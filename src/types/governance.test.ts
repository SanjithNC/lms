import { describe, it, expect } from 'vitest';
import {
    StudentState,
    BookState,
    validateStudentTransition,
    validateBookTransition
} from './governance';

describe('Governance Invariants', () => {
    describe('Student State Model', () => {
        it('allows valid transitions (Active -> Waiting)', () => {
            expect(() => validateStudentTransition(StudentState.Active, StudentState.Waiting)).not.toThrow();
        });

        it('allows valid transitions (Waiting -> Borrowing)', () => {
            expect(() => validateStudentTransition(StudentState.Waiting, StudentState.Borrowing)).not.toThrow();
        });

        it('FORBIDS illegal transitions (Graduated -> Borrowing)', () => {
            expect(() => validateStudentTransition(StudentState.Graduated, StudentState.Borrowing)).toThrow(/GOVERNANCE VIOLATION/);
        });

        it('FORBIDS illegal transitions (LeftInstitution -> Waiting)', () => {
            expect(() => validateStudentTransition(StudentState.LeftInstitution, StudentState.Waiting)).toThrow(/GOVERNANCE VIOLATION/);
        });
    });

    describe('Book State Model', () => {
        it('allows valid transitions (Available -> Reserved)', () => {
            expect(() => validateBookTransition(BookState.Available, BookState.Reserved)).not.toThrow();
        });

        it('FORBIDS illegal transitions (Overdue -> Available)', () => {
            expect(() => validateBookTransition(BookState.Overdue, BookState.Available)).toThrow(/GOVERNANCE VIOLATION/);
        });

        it('FORBIDS illegal transitions (Available -> Issued)', () => {
            // Must go through Reserved first
            expect(() => validateBookTransition(BookState.Available, BookState.Issued)).toThrow(/GOVERNANCE VIOLATION/);
        });
    });
});
