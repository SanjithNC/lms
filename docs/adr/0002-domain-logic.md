# ADR-002: Domain Logic & Pattern

**Date:** 2026-02-05
**Status:** ACCEPTED

## 1. Context
Governance Document `Untitled document.md` Section 7 states:
> "All state transitions and invariant checks SHALL be enforced exclusively by Business Logic. UI and administrators may REQUEST transitions but may not execute them directly."

Frameworks like React often encourage mixing logic with UI state (hooks). This poses a risk of "Logic Drift" where UI components bypass invariants.

## 2. Options Considered

### Option A: Logic in React Hooks
*   **Pros:** Standard React pattern.
*   **Cons:** Hard to test in isolation. Strong coupling between UI and Invariants. Violates "Enforced exclusively by Business Logic" (arguable, but risky).

### Option B: Pure Domain Layer (Recommended)
*   **Pros:**
    *   **Isolation:** Logic lives in pure Typescript classes (`LibraryManager`), independent of React.
    *   **Testable:** 100% unit verification of Invariants/FIFO without rendering components.
    *   **Compliance:** Strictly adheres to Section 7.
*   **Cons:** More boilerplate wiring to React.

## 3. Decision
We will use a **Pure Domain Layer**.

*   **Entities:** `Student` and `Book` will be defined as types/classes in `src/domain`.
*   **Manager:** A singleton/service `LibraryManager` will expose methods like `borrowBook(studentId, bookId)`.
*   **Validation:** The Manager will call `governance.ts` validators *before* applying changes.
*   **Integration:** React will subscribe to this Manager (via Context or Signals).

## 4. Consequences
*   UI components will be "Dumb", only rendering data and calling Manager methods.
*   We need a way to propagate changes from Domain -> React (e.g., `useSyncExternalStore` or simple event emitter).
