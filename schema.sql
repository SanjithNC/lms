-- =========================================================================================
-- Anti-Gravity LMS Schema
-- Generated based on Domain Entities (Strict Governance)
-- =========================================================================================

-- 1. STUDENTS
-- Represents the central identity. Includes both Domain State and Auth Credentials.
CREATE TABLE students (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    roll_number VARCHAR(20) NOT NULL UNIQUE, -- Hard Gate for Identity
    email VARCHAR(100) NOT NULL,
    
    -- Governance State Machine (Active, Waiting, Borrowing)
    state VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (state IN ('Active', 'Waiting', 'Borrowing')),
    
    -- Registration & Auth
    is_registered BOOLEAN DEFAULT FALSE,
    username VARCHAR(50) UNIQUE,
    password_hash VARCHAR(255), -- Store hashed password, not plaintext

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. BOOKS
-- Represents inventory assets. Tracked individually (singleton assets).
CREATE TABLE books (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    
    -- Detailed Meta-Data (Added based on User Req)
    author VARCHAR(100),
    call_no VARCHAR(50),
    call_bg_extension VARCHAR(50),
    volume VARCHAR(20),
    edition VARCHAR(20),
    price DECIMAL(10, 2),
    publisher VARCHAR(100),
    publisher_place VARCHAR(100),
    publishing_year VARCHAR(20),
    supplier VARCHAR(100),
    supplier_place VARCHAR(100),
    bill_date VARCHAR(20),
    date_of_entry VARCHAR(20),
    department VARCHAR(50),
    copies INT DEFAULT 1,
    is_reference BOOLEAN DEFAULT FALSE,
    
    -- Governance State Machine (Available, Reserved, Issued, Overdue, Returned)
    state VARCHAR(20) NOT NULL DEFAULT 'Available' CHECK (state IN ('Available', 'Reserved', 'Issued', 'Overdue', 'Returned')),
    
    -- Relationships (Foreign Keys for tracking possession)
    held_by_student_id VARCHAR(50),
    reserved_by_student_id VARCHAR(50),
    
    FOREIGN KEY (held_by_student_id) REFERENCES students(id) ON DELETE SET NULL,
    FOREIGN KEY (reserved_by_student_id) REFERENCES students(id) ON DELETE SET NULL
);

-- 3. RESERVATION QUEUES (FIFO)
-- Implements the strict FIFO invariant. 
-- Order is determined by `request_timestamp`.
CREATE TABLE reservation_queue (
    book_id VARCHAR(50) NOT NULL,
    student_id VARCHAR(50) NOT NULL,
    request_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    PRIMARY KEY (book_id, student_id),
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

-- 4. AUDIT LOG
-- Immutable, append-only ledger of all governance events.
CREATE TABLE audit_logs (
    id VARCHAR(50) PRIMARY KEY,
    timestamp BIGINT NOT NULL, -- Unix Timestamp for precision
    action VARCHAR(50) NOT NULL, -- e.g., 'BORROW_REQUEST', 'RETURN', 'REGISTER_STUDENT'
    details TEXT
);

-- =========================================================================================
-- QUERIES (Examples)
-- =========================================================================================

-- Get Student Verification
-- SELECT * FROM students WHERE roll_number = ? AND email = ?;

-- FIFO Ordering for Book
-- SELECT student_id FROM reservation_queue WHERE book_id = ? ORDER BY request_timestamp ASC;
