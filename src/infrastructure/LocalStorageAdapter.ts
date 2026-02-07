import { PersistenceAdapter, LibraryData } from '../domain/repository/PersistenceAdapter';
import { Book, Student, AuditEntry } from '../domain/entities';

const STORAGE_KEY = 'lms_governance_data';

export class LocalStorageAdapter implements PersistenceAdapter {
    /**
     * Helper to retrieve and parse current state.
     * Rehydrates entities (important for class methods).
     */
    private getSnapshot(): LibraryData {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return { students: [], books: [], reservationQueues: {}, auditLog: [] };

        try {
            const data = JSON.parse(raw);
            return {
                students: data.students.map((s: any) => new Student(s.id, s.name, s.rollNumber, s.email, s.state, s.issuedBookIds, s.isRegistered, s.username, s.password)),
                books: data.books.map((b: any) => new Book(
                    b.id,
                    b.title,
                    b.author,
                    b.callNo,
                    b.callBgExtension,
                    b.volume,
                    b.edition,
                    b.price,
                    b.publisher,
                    b.publisherPlace,
                    b.publishingYear,
                    b.supplier,
                    b.supplierPlace,
                    b.billDate,
                    b.dateOfEntry,
                    b.department,
                    b.copies,
                    b.isReference,
                    b.isShifted,
                    b.state,
                    b.heldByStudentId,
                    b.reservedByStudentId
                )),
                reservationQueues: data.reservationQueues || {},
                auditLog: data.auditLog || []
            };
        } catch (e) {
            console.error("Data corruption", e);
            return { students: [], books: [], reservationQueues: {}, auditLog: [] };
        }
    }

    private saveSnapshot(data: LibraryData) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }

    // ==========================================
    // Async Interface Implementation
    // ==========================================

    async load(): Promise<LibraryData | null> {
        // Simulate async delay if needed, but for LS it's instant.
        return this.getSnapshot();
    }

    async saveStudent(student: Student): Promise<void> {
        return this.saveStudents([student]);
    }

    async saveStudents(students: Student[]): Promise<void> {
        const data = this.getSnapshot();
        const studentMap = new Map<string, Student>();

        // 1. Index existing
        data.students.forEach(s => studentMap.set(s.id, s));

        // 2. Merge new
        students.forEach(s => studentMap.set(s.id, s));

        // 3. Reconstruct
        data.students = Array.from(studentMap.values());
        this.saveSnapshot(data);
    }

    async saveBook(book: Book): Promise<void> {
        return this.saveBooks([book]);
    }

    async saveBooks(books: Book[]): Promise<void> {
        const data = this.getSnapshot();
        const bookMap = new Map<string, Book>();

        // 1. Index existing
        data.books.forEach(b => bookMap.set(b.id, b));

        // 2. Merge new
        books.forEach(b => bookMap.set(b.id, b));

        // 3. Reconstruct
        data.books = Array.from(bookMap.values());
        this.saveSnapshot(data);
    }

    async updateBookState(bookId: string, newState: any, heldBy?: string | null, reservedBy?: string | null): Promise<void> {
        const data = this.getSnapshot();
        const book = data.books.find(b => b.id === bookId);
        if (book) {
            book.state = newState;
            book.heldByStudentId = heldBy || null;
            book.reservedByStudentId = reservedBy || null;
            this.saveSnapshot(data);
        }
    }

    async addToQueue(bookId: string, studentId: string): Promise<void> {
        const data = this.getSnapshot();
        if (!data.reservationQueues[bookId]) data.reservationQueues[bookId] = [];
        // FIFO: Push to end
        if (!data.reservationQueues[bookId].includes(studentId)) {
            data.reservationQueues[bookId].push(studentId);
            this.saveSnapshot(data);
        }
    }

    async removeFromQueue(bookId: string, studentId: string): Promise<void> {
        const data = this.getSnapshot();
        if (data.reservationQueues[bookId]) {
            data.reservationQueues[bookId] = data.reservationQueues[bookId].filter(id => id !== studentId);
            this.saveSnapshot(data);
        }
    }

    async logEvent(entry: AuditEntry): Promise<void> {
        const data = this.getSnapshot();
        data.auditLog.unshift(entry); // Newest first
        this.saveSnapshot(data);
    }

    async clear(): Promise<void> {
        localStorage.removeItem(STORAGE_KEY);
    }
}
