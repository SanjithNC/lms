# ADR-003: UI Routing & Layouts

**Date:** 2026-02-05
**Status:** ACCEPTED

## 1. Context
The user requires distinct views for "Admin" and "Student". Currently, the application is a single monolithic `App.tsx` acting as a Debug Console.
Governance "UI Canon" implies we will eventually have distinct screens that must be law. We need a router to support this.

## 2. Options Considered

### Option A: Conditional Rendering (State-based)
*   **Pros:** Simple, no extra deps.
*   **Cons:** No URL linkage. Cannot share specific "Page Links" (requested by user).

### Option B: React Router (Recommended)
*   **Pros:** Standard. Linkable URLs (`/admin`, `/student`). Supports browser history.
*   **Cons:** Bundle size increase.

## 3. Decision
We will use **react-router-dom**.

*   **URL Structure:**
    *   `/admin`: Full control plane.
    *   `/student`: Student-focused view.
    *   `/`: Landing / Redirect.

## 4. Consequences
*   `App.tsx` will become a `RouterProvider`.
*   Logic currently in `App.tsx` must be moved to `src/pages/AdminDashboard.tsx`.
