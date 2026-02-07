# ADR-006: Styling & Design System

**Date:** 2026-02-05
**Status:** ACCEPTED

## 1. Context
The application is functionally complete but visually raw.
Governance implies a need for a "Professional, Secure, and Auditable" aesthetic.

## 2. Options Considered

### Option A: Component Library (MUI/Bootstrap)
*   **Pros:** Fast.
*   **Cons:** High dependency drift, black-box behavior, difficult to fully govern.

### Option B: Vanilla CSS + CSS Variables (Recommended)
*   **Pros:** Zero deps, full control, follows "Anti-Drift".
*   **Cons:** More boilerplate.

## 3. Decision
We will use **Vanilla CSS with CSS Variables**.

*   **Design Tokens:** Defined in `index.css`.
*   **Components:** We will build a small set of "Governance Primitives" (`Button`, `Card`, `StatusBadge`).

## 4. Consequences
*   We gain a consistent "Design System".
*   Future UI updates just invoke these primitives.
