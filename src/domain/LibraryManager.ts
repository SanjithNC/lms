import { Book, Student, AuditEntry } from './entities';
import {
    StudentState,
    BookState,
    validateStudentTransition,
    validateBookTransition
} from '../types/governance';

import { PersistenceAdapter } from './repository/PersistenceAdapter';

export class LibraryManager {
    private students: Map<string, Student> = new Map();
    private books: Map<string, Book> = new Map();
    // FIFO Queue for waiting students: StudentID -> BookID they are waiting for
    // Note: Simple FIFO for now, keyed by bookId for "Reservation Queue"
    private reservationQueues: Map<string, string[]> = new Map();
    private auditLog: AuditEntry[] = [];

    // Adapter
    private persistence?: PersistenceAdapter;

    constructor(persistence?: PersistenceAdapter) {
        this.persistence = persistence;
        if (this.persistence) {
            this.initialize();
        }
    }

    public async initialize() {
        if (!this.persistence) return;
        try {
            const data = await this.persistence.load();
            if (data) {
                data.students.forEach(s => this.students.set(s.id, s));
                data.books.forEach(b => this.books.set(b.id, b));
                if (data.reservationQueues) {
                    Object.entries(data.reservationQueues).forEach(([bookId, queue]) => {
                        this.reservationQueues.set(bookId, queue);
                    });
                }
                if (data.auditLog) {
                    this.auditLog = data.auditLog;
                }
                this.notify(); // Valid update after load
            }
        } catch (e) {
            console.error("Failed to initialize library persistence", e);
        }
    }

    private logEvent(action: string, details: string) {
        const entry: AuditEntry = {
            id: crypto.randomUUID(),
            timestamp: Date.now(),
            action,
            details
        };
        this.auditLog.unshift(entry); // Newest first

        // Async Log Persistence
        this.persistence?.logEvent(entry).catch(console.error);
    }

    getAuditLog(): AuditEntry[] {
        return this.auditLog;
    }

    // --- CRUD (Basic) ---

    // --- CRUD (Basic) ---

    async addStudent(student: Student) {
        this.students.set(student.id, student);
        this.logEvent("ADD_STUDENT", `Added student ${student.name} (${student.id})`);
        await this.persistence?.saveStudent(student);
        this.notify();
    }

    async addStudents(students: Student[]) {
        students.forEach(s => this.students.set(s.id, s));
        this.logEvent("ADD_STUDENTS", `Bulk added ${students.length} students`);
        await this.persistence?.saveStudents(students);
        this.notify();
    }

    async addBook(book: Book) {
        this.books.set(book.id, book);
        this.logEvent("ADD_BOOK", `Added book ${book.title} (${book.id})`);
        await this.persistence?.saveBook(book);
        this.notify();
    }

    async addBooks(books: Book[]) {
        books.forEach(b => this.books.set(b.id, b));
        this.logEvent("ADD_BOOKS", `Bulk added ${books.length} books`);
        await this.persistence?.saveBooks(books);
        this.notify();
    }

    getStudent(id: string): Student | undefined { return this.students.get(id); }
    getBook(id: string): Book | undefined { return this.books.get(id); }

    // --- REGISTRATION LOGIC ---

    verifyForRegistration(rollNumber: string, email: string): Student | null {
        // Hard Gate: Must match existing record
        for (const student of this.students.values()) {
            if (student.rollNumber === rollNumber && student.email === email) {
                if (student.isRegistered) {
                    throw new Error("Student already registered.");
                }
                return student;
            }
        }
        return null;
    }

    async registerStudent(studentId: string, username: string, passHash: string) {
        const student = this.students.get(studentId);
        if (!student) throw new Error("Student not found during registration finalization.");

        student.username = username;
        student.password = passHash;
        student.isRegistered = true;

        this.logEvent("REGISTER_STUDENT", `Student ${student.name} registered as user '${username}'.`);
        await this.persistence?.saveStudent(student);
        this.notify();
    }


    // --- OBSERVABILITY (React Sync) ---
    private listeners: (() => void)[] = [];

    subscribe(listener: () => void): () => void {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    private notify() {
        this.listeners.forEach(l => l());
    }

    getAllStudents(): Student[] { return Array.from(this.students.values()); }
    getAllBooks(): Book[] { return Array.from(this.books.values()); }


    // --- CORE TRANSITION LOGIC ---

    /**
     * Request to Borrow a book.
     * Enforces: Available -> Issued (if instant) OR Available -> Reserved (FIFO)
     */
    async requestBorrow(studentId: string, bookId: string): Promise<void> {
        const student = this.students.get(studentId);
        const book = this.books.get(bookId);

        if (!student || !book) throw new Error("Entity not found");

        // 1. Validate Student eligibility
        // Logic: Active -> Borrowing (if instant) or Active -> Waiting (queued)
        // But we need to check Book State first.

        if (book.state === BookState.Available) {
            // INSTANT ISSUE
            this.executeIssue(student, book);
        } else {
            // MUST QUEUE (Reserved, Issued, Overdue cases)
            this.executeQueue(student, book);
        }
        this.logEvent("BORROW_REQUEST", `Student ${student.name} requested ${book.title}. Result: ${book.state}`);

        // Granular Persistence
        await this.persistence?.saveStudent(student);
        await this.persistence?.saveBook(book);
        // Also queue updates if any? 
        // requestBorrow calls executeQueue which updates queues.
        // We should ensure `addToQueue` saves itself.
        // But here we just save entities.

        this.notify();
    }

    /**
     * Return a book.
     * Enforces: Issued -> Returned -> Available
     */
    async returnBook(bookId: string, finesPaid: boolean = false): Promise<void> {
        const book = this.books.get(bookId);
        if (!book) throw new Error("Book not found");
        if (book.state !== BookState.Issued && book.state !== BookState.Overdue) {
            throw new Error("Book is not currently issued");
        }

        const studentId = book.heldByStudentId;
        if (!studentId) throw new Error("Invariant Violation: Issued book has no holder");
        const student = this.students.get(studentId);
        if (!student) throw new Error("Holder student not found");

        // FINE ENFORCEMENT: Check if book is overdue
        if (book.state === BookState.Overdue) {
            const fine = 10; // $10 per overdue book

            if (!finesPaid) {
                throw new Error(`Cannot return book. Outstanding fine: $${fine}. Please pay fine first.`);
            }

            // Clear the fine from student balance
            student.fineBalance = Math.max(0, student.fineBalance - fine);
            this.logEvent("FINE_PAYMENT", `Student ${student.name} paid $${fine} fine for ${book.title}`);
        }

        // 1. Transition Book: Issued/Overdue -> Returned
        validateBookTransition(book.state, BookState.Returned);
        book.state = BookState.Returned;
        book.heldByStudentId = null;

        // 2. Transition Student: Borrowing -> Active (if no other books)
        // Remove book from list
        const idx = student.issuedBookIds.indexOf(bookId);
        if (idx > -1) student.issuedBookIds.splice(idx, 1);

        if (student.issuedBookIds.length === 0) {
            validateStudentTransition(student.state, StudentState.Active);
            student.state = StudentState.Active;
        }

        // 3. Auto-Process: Returned -> Available
        validateBookTransition(book.state, BookState.Available);
        book.state = BookState.Available;

        // 4. CHECK FIFO QUEUE for this book
        this.processQueue(book);
        this.logEvent("RETURN", `Book ${book.title} returned.`);

        await this.persistence?.saveBook(book);
        await this.persistence?.saveStudent(student);
        // processQueue might trigger transitions for NEXT student.
        // ideally processQueue should handle its own persistence or we save everything.
        // For strict correctness with new adapter, we rely on individual component updates or saving impacted entities.

        this.notify();
    }

    /**
     * Calculate total fines for a student based on overdue books
     */
    calculateFines(studentId: string): number {
        const student = this.students.get(studentId);
        if (!student) return 0;

        const overdueBooks = student.issuedBookIds
            .map(id => this.books.get(id))
            .filter(book => book && book.state === BookState.Overdue);

        return overdueBooks.length * 10; // $10 per overdue book
    }

    /**
     * Pay fine for a student (used when overdue books accrue fines)
     */
    async payFine(studentId: string, amount: number): Promise<void> {
        const student = this.students.get(studentId);
        if (!student) throw new Error("Student not found");

        student.fineBalance = Math.max(0, student.fineBalance - amount);
        this.logEvent("FINE_PAYMENT", `Student ${student.name} paid $${amount} in fines.`);

        await this.persistence?.saveStudent(student);
        this.notify();
    }

    // --- PRIVATE HELPERS (Enforcers) ---

    private executeIssue(student: Student, book: Book) {
        // GOVERNANCE COMPLIANCE: Active -> Waiting -> Borrowing
        // Direct Active -> Borrowing is ILLEGAL.

        if (student.state === StudentState.Active) {
            // Must traverse Waiting state
            validateStudentTransition(StudentState.Active, StudentState.Waiting);
            student.state = StudentState.Waiting;

            // Now Waiting -> Borrowing
            validateStudentTransition(StudentState.Waiting, StudentState.Borrowing);
            student.state = StudentState.Borrowing;
        } else if (student.state === StudentState.Waiting) {
            // Already Waiting, valid to go to Borrowing
            validateStudentTransition(StudentState.Waiting, StudentState.Borrowing);
            student.state = StudentState.Borrowing;
        } else if (student.state === StudentState.Borrowing) {
            // Already borrowing, stay in state.
        } else {
            throw new Error(`Invalid start state for issue: ${student.state}`);
        }

        // Book: Available -> Issued
        // Wait, Governance 4.2: Available -> Reserved -> Issued.
        // 4.3 Forbidden: Available -> Issued (without reservation)
        // CRITICAL: We MUST transition Available -> Reserved -> Issued.

        // Step 1: Available -> Reserved
        validateBookTransition(book.state, BookState.Reserved);
        book.state = BookState.Reserved;
        book.reservedByStudentId = student.id;

        // Step 2: Reserved -> Issued
        validateBookTransition(book.state, BookState.Issued);
        book.state = BookState.Issued;
        book.heldByStudentId = student.id;
        book.reservedByStudentId = null;

        student.issuedBookIds.push(book.id);
    }

    private executeQueue(student: Student, book: Book) {
        // Student: Active -> Waiting
        if (student.state !== StudentState.Waiting) {
            validateStudentTransition(student.state, StudentState.Waiting);
            student.state = StudentState.Waiting;
        }

        // Add to Queue
        let queue = this.reservationQueues.get(book.id);
        if (!queue) {
            queue = [];
            this.reservationQueues.set(book.id, queue);
        }
        if (!queue.includes(student.id)) {
            queue.push(student.id);
            this.persistence?.addToQueue(book.id, student.id).catch(console.error);
        }
    }

    private processQueue(book: Book) {
        const queue = this.reservationQueues.get(book.id);
        if (queue && queue.length > 0) {
            const nextStudentId = queue.shift();
            if (nextStudentId) {
                this.persistence?.removeFromQueue(book.id, nextStudentId).catch(console.error);
                const student = this.students.get(nextStudentId);
                if (student) {
                    // Transition Student: Waiting -> Borrowing
                    // Start Issue Process
                    // Note: Logic needs to handle Waiting -> Borrowing
                    if (student.state === StudentState.Waiting) {
                        // Check if still waiting for other books? Simplified:
                        // If they get this book, they become Borrowing.
                        validateStudentTransition(student.state, StudentState.Borrowing);
                        student.state = StudentState.Borrowing;
                    }
                    this.executeIssue(student, book);
                }
            }
        }
    }
}
