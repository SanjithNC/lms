import { describe, it, expect, beforeEach } from 'vitest';
import { LibraryManager } from './LibraryManager';
import { Student, Book } from './entities';
import { StudentState, BookState } from '../types/governance';

describe('Strict Governance Enforcement', () => {
    let manager: LibraryManager;

    beforeEach(() => {
        manager = new LibraryManager();
    });

    it('GOV-01: Graduated Student CANNOT Borrow', async () => {
        const student = new Student('s_grad', 'Grad Student', '2020001', 'grad@test.com');
        // Manually set state to Graduated (simulating a future feature)
        student.state = StudentState.Graduated;

        const book = new Book('b1', 'Book');
        manager.addStudent(student);
        manager.addBook(book);

        // Attempt verify
        await expect(manager.requestBorrow('s_grad', 'b1')).rejects.toThrow();
    });

    it('GOV-02: LeftInstitution Student CANNOT Borrow', async () => {
        const student = new Student('s_left', 'Left Student', '2020002', 'left@test.com');
        student.state = StudentState.LeftInstitution;

        const book = new Book('b1', 'Book');
        manager.addStudent(student);
        manager.addBook(book);

        await expect(manager.requestBorrow('s_left', 'b1')).rejects.toThrow();
    });

    it('GOV-03: Cannot Return an Available Book', async () => {
        const book = new Book('b_avail', 'Available Book');
        book.state = BookState.Available;
        manager.addBook(book);

        await expect(manager.returnBook('b_avail')).rejects.toThrow("Book is not currently issued");
    });

    it('GOV-04: Cannot Return an Issued Book without Holder (Invariant)', async () => {
        const book = new Book('b_broken', 'Broken Book');
        book.state = BookState.Issued;
        book.heldByStudentId = null; // VIOLATION
        manager.addBook(book);

        await expect(manager.returnBook('b_broken')).rejects.toThrow("Invariant Violation");
    });
});
