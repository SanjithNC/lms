# Zero-G Library Management System (LMS)

A comprehensive Library Management System built with React, TypeScript, and Supabase.

## 🚀 Getting Started

### Prerequisites

*   Node.js (v18 or higher recommended)
*   npm

### Installation

1.  Open your terminal in the project directory.
2.  Install dependencies:
    ```bash
    npm install
    ```

### Running the Application

1.  Start the development server:
    ```bash
    npm run dev
    ```
2.  Open your browser and navigate to:
    **[http://localhost:5173](http://localhost:5173)**

## 🔑 Login Credentials

### Administrator
*   **Username:** `admin`
*   **Password:** `password`

### Students
Students must **Register** first via the Student Portal.
1.  Go to **Student Portal** -> **Register**.
2.  Enter Roll Number (e.g., `2024001`) and Email.
3.  Verify OTP (Mock OTP: check browser console or use `123456` if hardcoded).
4.  Create a Username and Password.
5.  Login with your new credentials.

## 📚 Features

*   **Admin Dashboard:** Manage books, students, and circulation (Check in/out).
*   **Stack Register:** View full catalog, Import/Export (Excel/CSV/PDF).
*   **Student Portal:** View borrowed books, fines, and search catalog.
*   **Audit Log:** Track all system activities.

## 🛠️ Tech Stack

*   **Frontend:** React, TypeScript, Vite
*   **Styling:** Vanilla CSS (Governance Compliant)
*   **State Management:** Context API + Observer Pattern
*   **Persistence:** Supabase (Primary) with LocalStorage fallback
