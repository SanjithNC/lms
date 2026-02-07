# ADR-004: Persistence Strategy

**Date:** 2026-02-05
**Status:** ACCEPTED

## 1. Context
Currently, `LibraryManager` stores data in-memory (`Map<string, Student>`). This data is lost on page reload.
User requires persistence.

## 2. Options Considered

### Option A: Server-Side Database (Postgres/SQLite)
*   **Pros:** Robust, multi-user.
*   **Cons:** Requires Backend API (Node/Python), out of scope for current "Client-Side First" Boot sequence.

### Option B: LocalStorage (Recommended)
*   **Pros:** Zero-config, persistent on client, simple JSON serialization.
*   **Cons:** Limited size (5MB), synchronous blocking (minor for small data).

## 3. Decision
We will use **LocalStorage** via a **Repository Pattern**.

*   **Pattern:** `LibraryManager` will rely on an `IPersistenceAdapter`.
*   **Implementation:** `LocalStorageAdapter` will serialize the entire state (Students, Books, Queues) to JSON Strings.
*   **Trigger:** Save on every mutation (simplest data consistency).

## 4. Consequences
*   `LibraryManager` must now handle `load()` logic at instantiation.
*   Data must be Serializable (Classes `Student` / `Book` need `toJSON`/`fromJSON` or plain object mapping).
