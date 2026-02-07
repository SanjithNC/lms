# ADR-010: Student Registration Protocol

**Date:** 2026-02-05
**Status:** ACCEPTED

## 1. Context
We require a strict, "Anti-Gravity" First-Time Login and Registration flow for students.
The system must enforce identity verification BEFORE allowing credential creation.

## 2. Decision
We will implement a **Hard-Gated, Sequential Registration Flow**.

### Core Invariants
1.  **Roll Number Verification (Hard Gate):**
    *   Input: Name, Roll Number, Email.
    *   Logic: Must match an existing, pre-seeded Student Record in the `LibraryManager`.
    *   Constraint: If verifying fails, NO OTP is generated. Process halts.

2.  **OTP Verification:**
    *   Input: 6-digit code.
    *   Constraint: OTP is only sent to the *registered* email address found in the DB (or provided during verification if matching).
    *   Expiry: Mocked implementation must simulate validity checks.

3.  **Credential Creation:**
    *   Input: Username, Password.
    *   Constraint: ONLY allowed after OTP success.
    *   Result: Updates the Student Record with these credentials and sets `isRegistered = true`.

4.  **Separation of Concerns:**
    *   **Registration:** One-time process to activate account.
    *   **Login:** Forever after, requires Username & Password.
    *   **No Auto-Login:** After registration completion, user is redirected to Login.

## 3. Data Structure Changes
**Student Entity:**
*   `rollNumber` (string, unique)
*   `email` (string)
*   `username` (string, nullable until registered)
*   `password` (string, nullable until registered) - *Mock: Plaintext/Simple Hash*
*   `isRegistered` (boolean)

## 4. Consequences
*   Admins must "Seed" students with Roll Numbers and Emails before they can register.
*   The "Student Login" page must split into "Login" and "First Time Registration".
