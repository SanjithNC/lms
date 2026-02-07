import { describe, it, expect, beforeEach } from 'vitest';
import { LibraryManager } from './LibraryManager';
import { Student, Book } from './entities';
import { StudentState, BookState } from '../types/governance';

describe('LibraryManager Core Logic', () => {
    let manager: LibraryManager;

    beforeEach(() => {
        manager = new LibraryManager();
    });

    it('Scenario 1: Instant Borrow (Available -> Issued)', () => {
        const student = new Student('s1', 'Alice', '2024001', 'alice@test.com');
        const book = new Book('b1', 'Guide to Galaxy');
        manager.addStudent(student);
        manager.addBook(book);

        manager.requestBorrow('s1', 'b1');

        expect(book.state).toBe(BookState.Issued);
        expect(book.heldByStudentId).toBe('s1');
        expect(student.state).toBe(StudentState.Borrowing);
        expect(student.issuedBookIds).toContain('b1');
    });

    it('Scenario 2: FIFO Queuing (Issued -> Reserved Queue)', () => {
        const alice = new Student('alice', 'Alice', '2024002', 'alice@test.com');
        const bob = new Student('bob', 'Bob', '2024003', 'bob@test.com');

        // Setup Book: Issued to 'other'
        const book = new Book('b1', 'Popular Book');
        book.state = BookState.Issued;
        book.heldByStudentId = 'other';

        manager.addStudent(alice);
        manager.addStudent(bob);
        manager.addBook(book);

        // 1. Alice requests -> Should Queue
        manager.requestBorrow('alice', 'b1');

        expect(alice.state).toBe(StudentState.Waiting);
        expect(book.state).toBe(BookState.Issued); // Unchanged

        // 2. Bob requests -> Should Queue behind Alice
        manager.requestBorrow('bob', 'b1');
        expect(bob.state).toBe(StudentState.Waiting);
    });

    it('Scenario 3: Return & Auto-Issue from Queue', () => {
        // Setup Holder: Borrowing 'b1'
        const holder = new Student('holder', 'Holder', '2024004', 'holder@test.com');
        holder.state = StudentState.Borrowing; // Manually set state
        holder.issuedBookIds.push('b1'); // Manually add book

        // Setup Waiter
        const waiter = new Student('waiter', 'Waiter', '2024005', 'waiter@test.com', StudentState.Waiting);

        // Setup Book: Issued to 'holder'
        const book = new Book('b1', 'Book');
        book.state = BookState.Issued;
        book.heldByStudentId = 'holder';

        manager.addStudent(holder);
        manager.addStudent(waiter);
        manager.addBook(book);

        // Simulate Waiter in Queue
        // We know 'executeQueue' does this, but we can't call private.
        // So we just re-request which puts them in queue.
        manager.requestBorrow('waiter', 'b1');

        // now return book
        manager.returnBook('b1');

        // Holder should be Active
        expect(holder.state).toBe(StudentState.Active);

        // Book should be Issued to Waiter now
        expect(book.state).toBe(BookState.Issued);
        expect(book.heldByStudentId).toBe('waiter');

        // Waiter should be Borrowing
        expect(waiter.state).toBe(StudentState.Borrowing);
    });

    it('Scenario 4: Forbid Issued -> Available if Queue exists (FIFO Enforcement)', () => {
        // This is implicitly tested by Scenario 3, but important conceptually.
        // If a book is returned and there is a queue, it MUST go to the next person, not Available.

        const holder = new Student('holder', 'Holder', '2024006', 'holder@test.com');
        holder.state = StudentState.Borrowing;
        holder.issuedBookIds.push('b1');

        const waiter = new Student('waiter', 'Waiter', '2024007', 'waiter@test.com', StudentState.Waiting);

        const book = new Book('b1', 'Book');
        book.state = BookState.Issued;
        book.heldByStudentId = 'holder';

        manager.addStudent(holder);
        manager.addStudent(waiter);
        manager.addBook(book);
        manager.requestBorrow('waiter', 'b1'); // Enqueue

        manager.returnBook('b1');

        expect(book.state).not.toBe(BookState.Available);
        expect(book.state).toBe(BookState.Issued);
    });
});
