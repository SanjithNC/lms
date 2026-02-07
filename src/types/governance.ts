/**
 * GOVERNANCE - AUTHORITATIVE TYPE DEFINITIONS
 * Source: e:\LMS\Governence\Untitled document.md
 * 
 * DO NOT MODIFY WITHOUT GOVERNANCE APPROVAL.
 */

// ============================================================================
// 3. Student State Model (Authoritative)
// ============================================================================

export enum StudentState {
    Active = 'Active',
    Waiting = 'Waiting',
    Borrowing = 'Borrowing',
    Graduated = 'Graduated',
    LeftInstitution = 'LeftInstitution',
}

// 3.2 Valid Student State Transitions
export const VALID_STUDENT_TRANSITIONS: Record<StudentState, StudentState[]> = {
    [StudentState.Active]: [StudentState.Waiting, StudentState.Graduated, StudentState.LeftInstitution],
    [StudentState.Waiting]: [StudentState.Borrowing], // FIFO enforcement happens in logic, but this is the valid state flow
    [StudentState.Borrowing]: [StudentState.Active, StudentState.Graduated, StudentState.LeftInstitution],
    [StudentState.Graduated]: [], // Terminal state
    [StudentState.LeftInstitution]: [], // Terminal state
};

// 3.3 Forbidden Student Transitions (Explicitly documented for clarity, though implied by strict typing)
// Graduated -> Borrowing
// LeftInstitution -> Borrowing
// Graduated -> Waiting
// LeftInstitution -> Waiting


// ============================================================================
// 4. Book State Model (Authoritative)
// ============================================================================

export enum BookState {
    Available = 'Available',
    Reserved = 'Reserved',
    Issued = 'Issued',
    Overdue = 'Overdue',
    Returned = 'Returned',
}

// 4.2 Valid Book State Transitions
export const VALID_BOOK_TRANSITIONS: Record<BookState, BookState[]> = {
    [BookState.Available]: [BookState.Reserved],
    [BookState.Reserved]: [BookState.Issued],
    [BookState.Issued]: [BookState.Returned, BookState.Overdue],
    [BookState.Overdue]: [BookState.Returned],
    [BookState.Returned]: [BookState.Available],
};


// ============================================================================
// INVARIANT ENFORCEMENT
// ============================================================================

/**
 * Validates if a Student state transition is legal according to governance.
 * @throws Error if transition is illegal.
 */
export function validateStudentTransition(current: StudentState, next: StudentState): void {
    const allowed = VALID_STUDENT_TRANSITIONS[current];
    if (!allowed.includes(next)) {
        throw new Error(`[GOVERNANCE VIOLATION] Illegal Student Transition: ${current} -> ${next}`);
    }
}

/**
 * Validates if a Book state transition is legal according to governance.
 * @throws Error if transition is illegal.
 */
export function validateBookTransition(current: BookState, next: BookState): void {
    const allowed = VALID_BOOK_TRANSITIONS[current];
    if (!allowed.includes(next)) {
        throw new Error(`[GOVERNANCE VIOLATION] Illegal Book Transition: ${current} -> ${next}`);
    }
}
