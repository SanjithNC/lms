# ADR-001: Tech Stack & Project Structure

**Date:** 2026-02-05
**Status:** ACCEPTED

## 1. Context / Problem Statement
The project operates under strict "Anti-Drift" governance. We need a technology stack that minimizes runtime ambiguity, enforces strict contracts, and prevents "silent fixes." The governance requires that "Schema & Data Authority" be respected and that "Invariants" be enforced programmatically.

The default environment is empty. We must bootstrap a development environment that allows for:
1.  **Strict Type Compliance:** To ensure code matches Governance Models.
2.  **Component Enapsulation:** To match the "Screens are Law" UI governance.
3.  **Local Execution:** Running on Windows user environment.

## 2. Options Considered

### Option A: Vanilla HTML/JS
*   **Pros:** Simple, no build steps.
*   **Cons:** Untyped. High risk of "silent drift" where code diverges from governance models without warnings. Violates the spirit of "Anti-Drift" by allowing loose types.

### Option B: Python (Django/Flask)
*   **Pros:** Strong backend logic.
*   **Cons:** Requires heavier setup. Governance emphasizes UI interactions ("Screens are Law") which suggests a rich client.

### Option C: TypeScript + React + Vite (Selected)
*   **Pros:**
    *   **TypeScript:** Enforces "Canonical schemas" at compile time. Invariants can be typed.
    *   **React:** Component model matches "UI Canon". State management aligns with "State Models".
    *   **Vite:** Fast, modern build tool compatible with current ecosystem.
*   **Cons:** Build step required.

## 3. Final Decision
We will use **TypeScript + React + Vite**.

*   **Language:** TypeScript (Strict Mode required).
*   **Framework:** React.
*   **Build Tool:** Vite.
*   **Package Manager:** npm.
*   **Persistence:** LocalStorage (Abstracted behind a Repository pattern to allow future swap to SQLite/DB).

## 4. Justification
This stack offers the highest compliance with the **Anti-Drift** rules:
1.  **Type Safety:** TypeScript ensures that `StudentState` and `BookState` defined in `Untitled document.md` are hard-coded constraints. A misspelling or invalid state transition becomes a compile error, not a runtime bug.
2.  **Explicit State:** React's state model forces explicit state updates, preventing "implicit state" forbidden by governance.

## 5. Consequences
*   **Positive:**
    *   Compile-time enforcement of Governance.
    *   Clear mapping of UI components to Governance Screens.
*   **Negative:**
    *   Requires `npm install` and build process.
    *   Boilerplate setup (tsconfig, etc.).
