# ADR-005: Authentication Strategy

**Date:** 2026-02-05
**Status:** ACCEPTED

## 1. Context
Currently, the `/admin` route is accessible to anyone.
Governance requires "Authorized Personnel Only" for sensitive operations (Borrow/Return/Add).

## 2. Options Considered

### Option A: Real Backend Auth (JWT/OAuth)
*   **Pros:** Secure.
*   **Cons:** Requires Backend API, out of scope for "Client-Side First".

### Option B: Mock Client-Side Auth (Recommended)
*   **Pros:** Immediate implementation, standard React Context pattern.
*   **Cons:** Not actually secure against a determined attacker (code is in browser), but sufficient for "Terminal Simulation".

## 3. Decision
We will use **Mock Client-Side Auth**.

*   **Credentials:** Hardcoded `admin` / `password`.
*   **Storage:** `localStorage.setItem('auth_token', 'mock_token')`.
*   **Guard:** `<RequireAuth>` wrapper component in Router.
*   **Student Auth:**
    *   **Method:** ID Match only (no password required for students).
    *   **Validation:** ID must exist in `LibraryManager`.

## 4. Consequences
*   User will need to "Log In" to see the Admin Panel.
*   We can differentiate "Admin" vs "Student" views more cleanly.
