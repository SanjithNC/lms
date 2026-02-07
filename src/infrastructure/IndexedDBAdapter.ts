import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { PersistenceAdapter, LibraryData } from '../domain/repository/PersistenceAdapter';
import { Book, Student, AuditEntry } from '../domain/entities';

interface LMSDB extends DBSchema {
    students: {
        key: string;
        value: any; // Storing raw object, rehydrated on load
    };
    books: {
        key: string;
        value: any;
    };
    reservation_queues: {
        key: string; // bookId
        value: { bookId: string; studentIds: string[] };
    };
    audit_log: {
        key: string; // entryId
        value: AuditEntry;
    };
}

export class IndexedDBAdapter implements PersistenceAdapter {
    private dbPromise: Promise<IDBPDatabase<LMSDB>>;

    constructor() {
        this.dbPromise = openDB<LMSDB>('lms-db', 1, {
            upgrade(db) {
                if (!db.objectStoreNames.contains('students')) {
                    db.createObjectStore('students', { keyPath: 'id' });
                }
                if (!db.objectStoreNames.contains('books')) {
                    db.createObjectStore('books', { keyPath: 'id' });
                }
                if (!db.objectStoreNames.contains('reservation_queues')) {
                    db.createObjectStore('reservation_queues', { keyPath: 'bookId' });
                }
                if (!db.objectStoreNames.contains('audit_log')) {
                    db.createObjectStore('audit_log', { keyPath: 'id' });
                }
            },
        });
    }

    async load(): Promise<LibraryData | null> {
        const db = await this.dbPromise;

        // Parallel reads
        const [rawStudents, rawBooks, rawQueues, rawLogs] = await Promise.all([
            db.getAll('students'),
            db.getAll('books'),
            db.getAll('reservation_queues'),
            db.getAll('audit_log'),
        ]);

        // Rehydration
        const students = rawStudents.map((s: any) => new Student(
            s.id, s.name, s.rollNumber, s.email, s.state, s.issuedBookIds, s.isRegistered, s.username, s.password, s.fineBalance
        ));

        const books = rawBooks.map((b: any) => new Book(
            b.id, b.title, b.author, b.callNo, b.callBgExtension, b.volume, b.edition, b.price,
            b.publisher, b.publisherPlace, b.publishingYear, b.supplier, b.supplierPlace, b.billDate,
            b.dateOfEntry, b.department, b.copies, b.isReference, b.isShifted, b.state,
            b.heldByStudentId, b.reservedByStudentId
        ));

        const reservationQueues: Record<string, string[]> = {};
        rawQueues.forEach(q => {
            reservationQueues[q.bookId] = q.studentIds;
        });

        // Logs should be sorted by timestamp descending usually, but store has no order guarantee.
        // We'll sort in memory.
        const auditLog = rawLogs.sort((a, b) => b.timestamp - a.timestamp);

        return { students, books, reservationQueues, auditLog };
    }

    async saveStudent(student: Student): Promise<void> {
        return this.saveStudents([student]);
    }

    async saveStudents(students: Student[]): Promise<void> {
        const db = await this.dbPromise;
        const tx = db.transaction('students', 'readwrite');
        const store = tx.objectStore('students');
        await Promise.all([
            ...students.map(s => store.put({ ...s })), // Spread to ensure POJO
            tx.done
        ]);
    }

    async saveBook(book: Book): Promise<void> {
        return this.saveBooks([book]);
    }

    async saveBooks(books: Book[]): Promise<void> {
        const db = await this.dbPromise;
        const tx = db.transaction('books', 'readwrite');
        const store = tx.objectStore('books');

        // Batch put
        await Promise.all([
            ...books.map(b => store.put({ ...b })),
            tx.done
        ]);
    }

    async updateBookState(bookId: string, newState: any, heldBy?: string | null, reservedBy?: string | null): Promise<void> {
        const db = await this.dbPromise;
        const book = await db.get('books', bookId);
        if (book) {
            book.state = newState;
            book.heldByStudentId = heldBy || null;
            book.reservedByStudentId = reservedBy || null;
            await db.put('books', book);
        }
    }

    async addToQueue(bookId: string, studentId: string): Promise<void> {
        const db = await this.dbPromise;
        const tx = db.transaction('reservation_queues', 'readwrite');
        const store = tx.objectStore('reservation_queues');

        let entry = await store.get(bookId);
        if (!entry) {
            entry = { bookId, studentIds: [] };
        }

        if (!entry.studentIds.includes(studentId)) {
            entry.studentIds.push(studentId);
            await store.put(entry);
        }
        await tx.done;
    }

    async removeFromQueue(bookId: string, studentId: string): Promise<void> {
        const db = await this.dbPromise;
        const tx = db.transaction('reservation_queues', 'readwrite');
        const store = tx.objectStore('reservation_queues');

        const entry = await store.get(bookId);
        if (entry) {
            entry.studentIds = entry.studentIds.filter(id => id !== studentId);
            await store.put(entry);
        }
        await tx.done;
    }

    async logEvent(entry: AuditEntry): Promise<void> {
        const db = await this.dbPromise;
        await db.put('audit_log', entry);
    }

    async clear(): Promise<void> {
        const db = await this.dbPromise;
        await db.clear('students');
        await db.clear('books');
        await db.clear('reservation_queues');
        await db.clear('audit_log');
    }
}
