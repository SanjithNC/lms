# ADR-009: Containerization Strategy

**Date:** 2026-02-05
**Status:** ACCEPTED

## 1. Context
To ensure the application runs consistently across different environments (Dev, Staging, Prod), we need a containerization strategy.

## 2. Options Considered

### Option A: Serve with Node.js
*   **Pros:** Easy to set up locally (`npm run preview`).
*   **Cons:** Not optimized for serving static assets. Node usage is higher than Nginx.

### Option B: Nginx + Static Files (Recommended)
*   **Pros:** Industry standard, extremely lightweight, high performance.
*   **Cons:** Requires additional Nginx config for Client-Side Routing (SPA).

## 3. Decision
We will use **Option B (Nginx)** in a Multi-Stage Dockerfile.

*   **Builder Stage:** compile source.
*   **Runner Stage:** Nginx Alpine image.

## 4. Consequences
*   We must ensure `nginx.conf` handles the `fallback` to `index.html` for all routes (SPA support).
