import { IndexedDBAdapter } from './IndexedDBAdapter';
import { Student, Book } from '../domain/entities';

const STORAGE_KEY = 'lms-storage';

export async function migrateFromLocalStorageToIndexedDB(): Promise<{ success: boolean; message: string; stats?: any }> {
    try {
        // 1. Read from LocalStorage
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            return { success: false, message: 'No data found in LocalStorage to migrate.' };
        }

        const data = JSON.parse(raw);

        // 2. Rehydrate entities
        const students = (data.students || []).map((s: any) => new Student(
            s.id, s.name, s.rollNumber, s.email, s.state, s.issuedBookIds, s.isRegistered, s.username, s.password, s.fineBalance
        ));

        const books = (data.books || []).map((b: any) => new Book(
            b.id, b.title, b.author, b.callNo, b.callBgExtension, b.volume, b.edition, b.price,
            b.publisher, b.publisherPlace, b.publishingYear, b.supplier, b.supplierPlace, b.billDate,
            b.dateOfEntry, b.department, b.copies, b.isReference, b.isShifted, b.state,
            b.heldByStudentId, b.reservedByStudentId
        ));

        // 3. Write to IndexedDB
        const adapter = new IndexedDBAdapter();

        if (students.length > 0) {
            await adapter.saveStudents(students);
        }

        if (books.length > 0) {
            await adapter.saveBooks(books);
        }

        // 4. Migrate reservation queues
        const queues = data.reservationQueues || {};
        for (const [bookId, studentIds] of Object.entries(queues)) {
            for (const studentId of studentIds as string[]) {
                await adapter.addToQueue(bookId, studentId);
            }
        }

        // 5. Migrate audit log
        const auditLog = data.auditLog || [];
        for (const entry of auditLog) {
            await adapter.logEvent(entry);
        }

        return {
            success: true,
            message: 'Migration completed successfully!',
            stats: {
                students: students.length,
                books: books.length,
                queues: Object.keys(queues).length,
                auditEntries: auditLog.length
            }
        };
    } catch (error) {
        console.error('Migration error:', error);
        return {
            success: false,
            message: `Migration failed: ${error instanceof Error ? error.message : 'Unknown error'}`
        };
    }
}

// Make it globally accessible for testing
(window as any).migrateData = migrateFromLocalStorageToIndexedDB;
