import { Book, Student, AuditEntry } from '../entities';

export interface LibraryData {
    students: Student[];
    books: Book[];
    reservationQueues: Record<string, string[]>;
    auditLog: AuditEntry[];
}

export interface PersistenceAdapter {
    // Initialization
    load(): Promise<LibraryData | null>;

    // Granular Updates
    saveStudent(student: Student): Promise<void>;
    saveStudents(students: Student[]): Promise<void>;
    saveBook(book: Book): Promise<void>;
    saveBooks(books: Book[]): Promise<void>;

    // Complex Updates
    updateBookState(bookId: string, newState: string, heldBy?: string | null, reservedBy?: string | null): Promise<void>;
    addToQueue(bookId: string, studentId: string): Promise<void>;
    removeFromQueue(bookId: string, studentId: string): Promise<void>;

    logEvent(entry: AuditEntry): Promise<void>;

    clear(): Promise<void>;
}
