# ADR-007: Audit Logging Strategy

**Date:** 2026-02-05
**Status:** ACCEPTED

## 1. Context
Governance requires traceability. We need to know WHO did WHAT and WHEN.
Currently, state changes are ephemeral or just snapshots. We lack a history.

## 2. Options Considered

### Option A: Console Logging
*   **Pros:** Easy.
*   **Cons:** Not persisted, user cannot see it.

### Option B: Structured Event Log (Recommended)
*   **Pros:** Persisted, queryable, displayable in UI.
*   **Cons:** Increases storage size over time (LocalStorage has 5MB limit).

## 3. Decision
We will use **Structured Event Log**.

*   **Structure:** `AuditEntry { id, timestamp, type, description }`.
*   **Storage:** Appended to the `lms_governance_data` JSON.
*   **Retention:** For now, keep all. (Future: Rotate/Archive).

## 4. Consequences
*   Every logic method in `LibraryManager` must explicitly log its action.
*   Admin UI needs space to show this table.
