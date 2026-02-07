# ADR-008: Search & Filtering Strategy

**Date:** 2026-02-05
**Status:** ACCEPTED

## 1. Context
As the library grows, finding specific books or students in a long list becomes difficult.
Scrolling is inefficient.

## 2. Options Considered

### Option A: Server-Side Search
*   **Pros:** Scalable to millions of records.
*   **Cons:** Overkill for current architecture (LocalStorage / In-Memory).

### Option B: Client-Side Filtering (Recommended)
*   **Pros:** Instant feedback, zero latency, extremely simple to implement with React.
*   **Cons:** Performance degrades if data > 10,000 items (Browser limit).

## 3. Decision
We will use **Client-Side Filtering**.

*   **Mechanism:** React `.filter()` on the derived arrays from `LibraryManager`.
*   **UI:** A reusable `SearchInput` component.
*   **Scope:** Title, Name, ID, and State text.

## 4. Consequences
*   Immediate UX improvement.
*   No changes to Domain Logic required (Pure UI concern).
