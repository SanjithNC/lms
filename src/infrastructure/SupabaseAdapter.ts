import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { PersistenceAdapter, LibraryData } from '../domain/repository/PersistenceAdapter';
import { Student, Book, AuditEntry } from '../domain/entities';

export class SupabaseAdapter implements PersistenceAdapter {
    private supabase: SupabaseClient;

    constructor(url: string, key: string) {
        this.supabase = createClient(url, key);
    }

    async load(): Promise<LibraryData | null> {
        // Load Students
        const { data: students, error: sErr } = await this.supabase.from('students').select('*');
        if (sErr) console.error(sErr);

        // Load Books
        const { data: books, error: bErr } = await this.supabase.from('books').select('*');
        if (bErr) console.error(bErr);

        // Load Queue (Complex join or just select all)
        const { data: queue, error: qErr } = await this.supabase.from('reservation_queue').select('*');
        if (qErr) console.error(qErr);

        // Load Audit
        const { data: logs, error: lErr } = await this.supabase.from('audit_logs').select('*').order('timestamp', { ascending: false });
        if (lErr) console.error(lErr);

        // Reconstruct Data Structure
        const studentMap = (students || []).map((s: any) =>
            new Student(s.id, s.name, s.roll_number, s.email, s.state, [], s.is_registered, s.username, s.password_hash)
        );
        const bookMap = (books || []).map((b: any) =>
            new Book(
                b.id,
                b.title,
                b.author,
                b.call_no, // Note: Snake_case from DB? Need to check schema or mapping
                b.call_bg_extension,
                b.volume,
                b.edition,
                b.price,
                b.publisher,
                b.publisher_place,
                b.publishing_year,
                b.supplier,
                b.supplier_place,
                b.bill_date,
                b.date_of_entry,
                b.department,
                b.copies,
                b.is_reference,
                b.is_shifted,
                b.state,
                b.held_by_student_id,
                b.reserved_by_student_id
            )
        );

        // Rebuild Queues
        const queues: Record<string, string[]> = {};
        (queue || []).forEach((q: any) => {
            if (!queues[q.book_id]) queues[q.book_id] = [];
            queues[q.book_id].push(q.student_id);
        });

        // Rebuild Logs
        const auditLog: AuditEntry[] = (logs || []).map((l: any) => ({
            id: l.id,
            timestamp: l.timestamp,
            action: l.action,
            details: l.details
        }));

        return {
            students: studentMap,
            books: bookMap,
            reservationQueues: queues,
            auditLog
        };
    }

    async saveStudent(student: Student): Promise<void> {
        return this.saveStudents([student]);
    }

    async saveStudents(students: Student[]): Promise<void> {
        if (students.length === 0) return;
        const rows = students.map(s => ({
            id: s.id,
            name: s.name,
            roll_number: s.rollNumber,
            email: s.email,
            state: s.state,
            is_registered: s.isRegistered,
            username: s.username,
            password_hash: s.password // Handle mapping
        }));

        const { error } = await this.supabase.from('students').upsert(rows);
        if (error) console.error('Error saving students:', error);
    }

    async saveBook(book: Book): Promise<void> {
        return this.saveBooks([book]);
    }

    async saveBooks(books: Book[]): Promise<void> {
        if (books.length === 0) return;
        const rows = books.map(b => ({
            id: b.id,
            title: b.title,
            state: b.state,
            held_by_student_id: b.heldByStudentId,
            reserved_by_student_id: b.reservedByStudentId
            // note: if we want to save other metadata like author/etc to supabase, 
            // the table needs those columns. Assuming simple schema for now or JSONB.
        }));

        const { error } = await this.supabase.from('books').upsert(rows);
        if (error) console.error('Error saving books:', error);
    }

    async updateBookState(bookId: string, newState: string, heldBy?: string | null, reservedBy?: string | null): Promise<void> {
        const { error } = await this.supabase.from('books').update({
            state: newState,
            held_by_student_id: heldBy,
            reserved_by_student_id: reservedBy
        }).eq('id', bookId);
        if (error) console.error('Error updating book:', error);
    }

    async addToQueue(bookId: string, studentId: string): Promise<void> {
        const { error } = await this.supabase.from('reservation_queue').insert({
            book_id: bookId,
            student_id: studentId
        });
        if (error) console.error('Error adding to queue:', error);
    }

    async removeFromQueue(bookId: string, studentId: string): Promise<void> {
        const { error } = await this.supabase.from('reservation_queue')
            .delete()
            .eq('book_id', bookId)
            .eq('student_id', studentId);
        if (error) console.error('Error removing from queue:', error);
    }

    async logEvent(entry: AuditEntry): Promise<void> {
        const { error } = await this.supabase.from('audit_logs').insert({
            id: entry.id,
            timestamp: entry.timestamp,
            action: entry.action,
            details: entry.details
        });
        if (error) console.error('Error logging event:', error);
    }

    async clear(): Promise<void> {
        // Danger zone - maybe don't implement for remote DB
    }
}
