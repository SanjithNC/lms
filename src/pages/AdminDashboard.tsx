import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLibraryState } from '../context/LibraryContext';
import { Student } from '../domain/entities';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { SearchInput } from '../components/ui/SearchInput';
import * as XLSX from 'xlsx';

export default function AdminDashboard() {
    const library = useLibraryState();

    // Local state for form inputs
    const [sName, setSName] = useState('');
    const [sRoll, setSRoll] = useState('');
    const [sEmail, setSEmail] = useState('');
    const [borrowSId, setBorrowSId] = useState('');
    const [borrowBId, setBorrowBId] = useState('');

    // Search filters
    const [studentFilter, setStudentFilter] = useState('');
    const [hasSearchedStudents, setHasSearchedStudents] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);


    // Student filtering - only show results when search is performed
    const filteredStudents = hasSearchedStudents && studentFilter.trim()
        ? library.getAllStudents().filter(s =>
            s.name.toLowerCase().includes(studentFilter.toLowerCase()) ||
            s.id.toLowerCase().includes(studentFilter.toLowerCase()) ||
            s.rollNumber.toLowerCase().includes(studentFilter.toLowerCase()) ||
            s.state.toLowerCase().includes(studentFilter.toLowerCase())
        )
        : [];

    const handleStudentSearch = (value: string) => {
        setStudentFilter(value);
        if (value.trim()) {
            setHasSearchedStudents(true);
        }
    };

    const handleAddStudent = () => {
        if (!sName || !sRoll || !sEmail) {
            alert("All fields (Name, Roll, Email) are required.");
            return;
        }

        // STRICT ROLL NUMBER VALIDATION
        // Format: YYdddNN (e.g., 24cse01)
        const rollNumberRegex = /^[0-9]{2}[a-z]{3}[0-9]{2}$/;

        if (!rollNumberRegex.test(sRoll)) {
            let reason = '';
            if (sRoll.length !== 7) {
                reason = `must be exactly 7 characters (found ${sRoll.length})`;
            } else if (!/^[0-9]{2}/.test(sRoll)) {
                reason = 'first 2 characters must be digits (year, e.g., 24)';
            } else if (!/[a-z]{3}/.test(sRoll.substring(2, 5))) {
                reason = 'characters 3-5 must be lowercase letters (department, e.g., cse)';
            } else if (!/[0-9]{2}$/.test(sRoll)) {
                reason = 'last 2 characters must be digits (roll, e.g., 01)';
            } else {
                reason = 'invalid format';
            }
            alert(`Invalid Roll Number: ${reason}\n\nExpected format: YYdddNN (e.g., 24cse01)`);
            return;
        }

        const id = 's' + Math.floor(Math.random() * 10000);
        library.addStudent(new Student(id, sName, sRoll, sEmail));
        setSName('');
        setSRoll('');
        setSEmail('');
    };



    const handleBorrow = () => {
        try {
            // Look up student by roll number
            const student = library.getAllStudents().find(s => s.rollNumber.toLowerCase() === borrowSId.toLowerCase());
            if (!student) {
                alert(`Student with roll number "${borrowSId}" not found.`);
                return;
            }

            library.requestBorrow(student.id, borrowBId);
            setBorrowSId('');
            setBorrowBId('');
        } catch (e: any) {
            alert(e.message);
        }
    };

    const handleReturn = (bookId: string) => {
        try {
            const book = library.getAllBooks().find(b => b.id === bookId);
            if (!book) {
                alert("Book not found");
                return;
            }

            // Check if book is overdue (requires fine payment)
            if (book.state === 'Overdue') {
                const fine = 10; // $10 per overdue book
                const studentId = book.heldByStudentId;
                const student = studentId ? library.getAllStudents().find(s => s.id === studentId) : null;

                const confirmed = window.confirm(
                    `This book is OVERDUE.\n\n` +
                    `Student: ${student?.name || 'Unknown'}\n` +
                    `Fine Amount: $${fine}\n\n` +
                    `Has the student paid the fine?`
                );

                if (!confirmed) {
                    alert("Return cancelled. Fine must be paid before returning an overdue book.");
                    return;
                }

                // Proceed with fine payment = true
                library.returnBook(bookId, true);
            } else {
                // Normal return (no fines)
                library.returnBook(bookId, false);
            }

            setBorrowBId(''); // Clear the input
        } catch (e: any) {
            alert(e.message);
        }
    };

    const handleStudentImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const data = evt.target?.result;
                let rows: any[] = [];

                if (file.name.endsWith('.csv')) {
                    // CSV parsing
                    const text = data as string;
                    const lines = text.split('\n').filter(l => l.trim());
                    const headers = lines[0].split(',').map(h => h.trim());

                    for (let i = 1; i < lines.length; i++) {
                        const values = lines[i].split(',').map(v => v.trim());
                        const row: any = {};
                        headers.forEach((h, idx) => row[h] = values[idx]);
                        rows.push(row);
                    }
                } else {
                    // Excel parsing
                    const workbook = XLSX.read(data, { type: 'binary' });
                    const sheetName = workbook.SheetNames[0];
                    rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
                }

                // Debug: Show what columns were found
                if (rows.length > 0) {
                    console.log('Student Import - Columns found in file:', Object.keys(rows[0]));
                }

                // Fuzzy column matching
                const normalize = (str: string) => str.toLowerCase().replace(/[^a-z0-9]/g, '');
                const findColumn = (row: any, possibleNames: string[]) => {
                    const rowKeys = Object.keys(row);
                    for (const possible of possibleNames) {
                        const normalizedTarget = normalize(possible);
                        const match = rowKeys.find(k => normalize(k) === normalizedTarget);
                        if (match && row[match]) return String(row[match]).trim();
                    }
                    return null;
                };

                let imported = 0;
                let skipped = 0;
                const issues: string[] = [];

                rows.forEach((row, idx) => {
                    const name = findColumn(row, ['Name', 'Student Name', 'StudentName', 'FullName', 'Full Name']);
                    const rollNumber = findColumn(row, ['Roll Number', 'RollNumber', 'Roll No', 'RollNo', 'Roll', 'Student ID', 'StudentID', 'ID']);
                    const email = findColumn(row, ['Email', 'E-mail', 'EmailAddress', 'Email Address', 'Mail', 'Contact Number', 'ContactNumber', 'Phone', 'PhoneNumber', 'Phone Number', 'Mobile', 'Contact']);

                    if (!name || !rollNumber || !email) {
                        skipped++;
                        if (issues.length < 5) {
                            issues.push(`Row ${idx + 2}: Missing ${!name ? 'Name' : !rollNumber ? 'Roll Number' : 'Email'}`);
                        }
                        return;
                    }

                    // STRICT ROLL NUMBER VALIDATION
                    // Format: YYdddNN (e.g., 24cse01)
                    // YY = last 2 digits of joining year (numeric)
                    // ddd = department code (3 lowercase letters)
                    // NN = roll number (2 digits)
                    const rollNumberRegex = /^[0-9]{2}[a-z]{3}[0-9]{2}$/;

                    if (!rollNumberRegex.test(rollNumber)) {
                        skipped++;
                        if (issues.length < 5) {
                            let reason = '';
                            if (rollNumber.length !== 7) {
                                reason = `must be exactly 7 characters (found ${rollNumber.length})`;
                            } else if (!/^[0-9]{2}/.test(rollNumber)) {
                                reason = 'first 2 characters must be digits (year)';
                            } else if (!/[a-z]{3}/.test(rollNumber.substring(2, 5))) {
                                reason = 'characters 3-5 must be lowercase letters (department)';
                            } else if (!/[0-9]{2}$/.test(rollNumber)) {
                                reason = 'last 2 characters must be digits (roll)';
                            } else {
                                reason = 'invalid format (expected: YYdddNN, e.g., 24cse01)';
                            }
                            issues.push(`Row ${idx + 2}: Roll Number "${rollNumber}" ${reason}`);
                        }
                        return;
                    }

                    const id = 's' + Math.floor(Math.random() * 10000);
                    library.addStudent(new Student(id, name, rollNumber, email));
                    imported++;
                });

                let message = `Successfully imported ${imported} students!`;
                if (skipped > 0) {
                    message += `\n\nSkipped ${skipped} rows due to issues:`;
                    if (issues.length > 0) {
                        message += '\n' + issues.join('\n');
                        if (skipped > issues.length) {
                            message += `\n... and ${skipped - issues.length} more`;
                        }
                    }
                }
                alert(message);
                e.target.value = ''; // Reset file input
            } catch (error: any) {
                alert(`Import failed: ${error.message}`);
            }
        };

        if (file.name.endsWith('.csv')) {
            reader.readAsText(file);
        } else {
            reader.readAsBinaryString(file);
        }
    };

    return (
        <div className="container">
            <div style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1>Governance Control Plane</h1>
                    <p style={{ color: 'var(--gov-warning)', fontWeight: 600 }}>Authorized Personnel Only</p>
                </div>
                <Link to="/admin/stack-register">
                    <Button>View Stack Register</Button>
                </Link>
            </div>

            {/* CHECKOUT & RETURN - MOVED TO TOP */}
            <div style={{ marginBottom: '32px' }}>
                <div className="grid-2">
                    <Card title="Checkout Book">
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexDirection: 'column' }}>
                            <input
                                placeholder="Student Roll Number (e.g., 24cse01)"
                                value={borrowSId}
                                onChange={e => setBorrowSId(e.target.value)}
                                style={{ width: '100%', padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px' }}
                            />
                            <input
                                placeholder="Book ID (click book below)"
                                value={borrowBId}
                                onChange={e => setBorrowBId(e.target.value)}
                                style={{ width: '100%', padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px' }}
                            />
                            <Button onClick={handleBorrow} style={{ width: '100%' }}>Checkout</Button>
                        </div>
                    </Card>

                    <Card title="Return Book">
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexDirection: 'column' }}>
                            <input
                                placeholder="Student Roll Number (e.g., 24cse01)"
                                value={borrowSId}
                                onChange={e => setBorrowSId(e.target.value)}
                                style={{ width: '100%', padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px' }}
                            />
                            <input
                                placeholder="Book ID (or click issued book below)"
                                value={borrowBId}
                                onChange={e => setBorrowBId(e.target.value)}
                                style={{ width: '100%', padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px' }}
                            />
                            <Button onClick={() => handleReturn(borrowBId)} variant="secondary" style={{ width: '100%' }}>Return</Button>
                        </div>
                    </Card>
                </div>
            </div>

            <div className="grid-2">
                {/* STUDENTS */}
                <Card title="Students">
                    <SearchInput
                        placeholder="Search students by name, roll number..."
                        value={studentFilter}
                        onSearch={handleStudentSearch}
                    />
                    <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 16px 0' }}>
                        {!hasSearchedStudents ? (
                            <li style={{ padding: '40px', textAlign: 'center', color: 'var(--gov-text-muted)' }}>
                                <p style={{ margin: 0, fontSize: '1.1rem' }}>🔍 Enter a search term to find students</p>
                                <p style={{ margin: '8px 0 0 0', fontSize: '0.9rem' }}>Search by name or roll number</p>
                            </li>
                        ) : filteredStudents.length === 0 ? (
                            <li style={{ padding: '40px', textAlign: 'center', color: 'var(--gov-text-muted)' }}>
                                <p style={{ margin: 0, fontSize: '1.1rem' }}>No students found matching "{studentFilter}"</p>
                                <p style={{ margin: '8px 0 0 0', fontSize: '0.9rem' }}>Try a different search term</p>
                            </li>
                        ) : (
                            filteredStudents.map(s => (
                                <li key={s.id}
                                    style={{
                                        padding: '12px 0',
                                        borderBottom: '1px solid var(--border-light)',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center'
                                    }}
                                >
                                    <div style={{ flex: 1 }}>
                                        <div
                                            style={{
                                                fontWeight: 600,
                                                cursor: 'pointer',
                                                color: 'var(--gov-primary)',
                                                textDecoration: 'underline'
                                            }}
                                            onClick={() => setSelectedStudent(s)}
                                            title="Click to view full details"
                                        >
                                            {s.name}
                                        </div>
                                        <small style={{ fontSize: '0.85em', color: 'var(--gov-text-muted)' }}>
                                            Roll: {s.rollNumber}
                                        </small>
                                    </div>
                                    <Button
                                        variant="secondary"
                                        onClick={() => setBorrowSId(s.rollNumber)}
                                        style={{ fontSize: '0.75em', padding: '4px 12px' }}
                                        title="Select for Checkout/Return"
                                    >
                                        Select
                                    </Button>
                                </li>
                            ))
                        )}
                    </ul>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <input
                                placeholder="Name"
                                value={sName}
                                onChange={e => setSName(e.target.value)}
                                style={{ padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px', flex: 1 }}
                            />
                            <input
                                placeholder="Roll No (7 chars)"
                                value={sRoll}
                                onChange={e => setSRoll(e.target.value)}
                                style={{ padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px', width: '120px' }}
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <input
                                placeholder="Email"
                                value={sEmail}
                                onChange={e => setSEmail(e.target.value)}
                                style={{ padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px', flex: 1 }}
                            />
                            <Button onClick={handleAddStudent}>Add Student</Button>
                        </div>
                        <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--border-light)' }}>
                            <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.9em', color: 'var(--gov-text-muted)' }}>
                                Import Students (Excel/CSV)
                            </label>
                            <input
                                type="file"
                                accept=".xlsx,.xls,.csv"
                                onChange={handleStudentImport}
                                style={{ width: '100%', padding: '4px', fontSize: '0.85em' }}
                            />
                            <small style={{ color: 'var(--gov-text-muted)', display: 'block', marginTop: '4px' }}>
                                Expected columns: Name, Roll Number, Email
                            </small>
                        </div>
                    </div>
                </Card>

            </div>

            {/* AUDIT LOG */}
            <div style={{ marginTop: '32px' }}>
                <Card title="Audit Log">
                    <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                            <thead>
                                <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--border-light)' }}>
                                    <th style={{ padding: '8px' }}>Timestamp</th>
                                    <th style={{ padding: '8px' }}>Action</th>
                                    <th style={{ padding: '8px' }}>Details</th>
                                </tr>
                            </thead>
                            <tbody>
                                {library.getAuditLog().map(entry => (
                                    <tr key={entry.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                                        <td style={{ padding: '8px', color: 'var(--gov-text-muted)' }}>
                                            {new Date(entry.timestamp).toLocaleString()}
                                        </td>
                                        <td style={{ padding: '8px', fontWeight: 600 }}>{entry.action}</td>
                                        <td style={{ padding: '8px' }}>{entry.details}</td>
                                    </tr>
                                ))}
                                {library.getAuditLog().length === 0 && (
                                    <tr>
                                        <td colSpan={3} style={{ padding: '16px', textAlign: 'center', color: 'var(--gov-text-muted)' }}>
                                            No events recorded yet.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>

            {/* Student Detail Modal */}
            {selectedStudent && (
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'rgba(0,0,0,0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1000
                    }}
                    onClick={() => setSelectedStudent(null)}
                >
                    <div
                        style={{
                            background: 'white',
                            borderRadius: '8px',
                            padding: '24px',
                            maxWidth: '500px',
                            width: '90%',
                            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '2px solid var(--gov-primary)', paddingBottom: '12px' }}>
                            <h2 style={{ margin: 0, color: 'var(--gov-primary)' }}>Student Details</h2>
                            <button
                                onClick={() => setSelectedStudent(null)}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    fontSize: '24px',
                                    cursor: 'pointer',
                                    color: '#666'
                                }}
                            >
                                ✕
                            </button>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '12px', fontSize: '0.9rem' }}>
                            <div style={{ fontWeight: 600, color: '#555' }}>Name:</div>
                            <div><strong>{selectedStudent.name}</strong></div>

                            <div style={{ fontWeight: 600, color: '#555' }}>Roll Number:</div>
                            <div>{selectedStudent.rollNumber}</div>

                            <div style={{ fontWeight: 600, color: '#555' }}>Email:</div>
                            <div>{selectedStudent.email}</div>

                            <div style={{ fontWeight: 600, color: '#555' }}>Student ID:</div>
                            <div>{selectedStudent.id}</div>

                            <div style={{ fontWeight: 600, color: '#555' }}>Status:</div>
                            <div><StatusBadge status={selectedStudent.state} /></div>

                            <div style={{ fontWeight: 600, color: '#555' }}>Due Amount:</div>
                            <div>
                                <strong style={{ color: selectedStudent.fineBalance > 0 ? '#d32f2f' : '#2e7d32' }}>
                                    ₹{selectedStudent.fineBalance.toFixed(2)}
                                </strong>
                            </div>

                            <div style={{ fontWeight: 600, color: '#555' }}>Books Issued:</div>
                            <div>
                                {selectedStudent.issuedBookIds.length === 0 ? (
                                    <span style={{ color: 'var(--gov-text-muted)' }}>None</span>
                                ) : (
                                    <ul style={{ margin: 0, paddingLeft: '20px' }}>
                                        {selectedStudent.issuedBookIds.map((bookId: string, idx: number) => {
                                            const book = library.getAllBooks().find(b => b.id === bookId);
                                            return (
                                                <li key={idx} style={{ marginBottom: '4px' }}>
                                                    {book ? `${book.title} (${book.id})` : bookId}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}
                            </div>
                        </div>

                        <div style={{ marginTop: '20px', textAlign: 'right' }}>
                            <Button onClick={() => setSelectedStudent(null)}>Close</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
