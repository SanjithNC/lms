import { useState, useMemo } from 'react';
import { useLibraryState } from '../context/LibraryContext';
import { useAuth } from '../context/AuthContext';
import { BookState } from '../types/governance';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/StatusBadge';
import { SearchInput } from '../components/ui/SearchInput';

export default function StudentPortal() {
    const library = useLibraryState();
    const auth = useAuth();
    const [filter, setFilter] = useState('');

    const student = auth.user?.studentId ? library.getAllStudents().find(s => s.id === auth.user?.studentId) : null;

    // Memoize expensive filtering operations
    const allBooks = useMemo(() => {
        if (!filter.trim()) return []; // Return empty if no search query

        const lowerFilter = filter.toLowerCase();
        return library.getAllBooks().filter(b =>
            b.title.toLowerCase().includes(lowerFilter) ||
            b.id.toLowerCase().includes(lowerFilter)
        );
    }, [filter, library]);

    const availableBooks = useMemo(() =>
        allBooks.filter(b => b.state === BookState.Available),
        [allBooks]
    );

    const issuedBooks = useMemo(() =>
        allBooks.filter(b => b.state !== BookState.Available),
        [allBooks]
    );

    return (
        <div className="container">
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '8px' }}>Library Catalog</h1>
                {student && (
                    <div style={{ marginBottom: '30px', textAlign: 'left', maxWidth: '800px', margin: '0 auto 40px auto' }}>
                        <Card title="My Profile">
                            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
                                <div>
                                    <h3 style={{ margin: 0, color: 'var(--gov-accent)' }}>{student.name}</h3>
                                    <p style={{ margin: '4px 0', color: 'var(--gov-text-muted)' }}>Roll No: <strong>{student.rollNumber}</strong></p>
                                    <p style={{ margin: 0, color: 'var(--gov-text-muted)' }}>Email: {student.email}</p>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <h4 style={{ margin: 0 }}>Due Fines</h4>
                                    {(() => {
                                        // Calculate Fines
                                        const fines = library.calculateFines(student.id);
                                        const overdueCount = library.getAllBooks()
                                            .filter(b => b.heldByStudentId === student.id && b.state === BookState.Overdue)
                                            .length;

                                        return (
                                            <>
                                                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: fines > 0 ? 'var(--gov-danger)' : 'var(--gov-success)' }}>
                                                    ${fines}
                                                </div>
                                                <small style={{ color: 'var(--gov-text-muted)' }}>
                                                    {overdueCount} Overdue Book{overdueCount !== 1 ? 's' : ''}
                                                </small>
                                            </>
                                        );
                                    })()}
                                </div>
                            </div>
                        </Card>
                    </div>
                )}
                <p style={{ color: 'var(--gov-text-muted)' }}>Browse our collection and check availability.</p>
                <div style={{ maxWidth: '500px', margin: '20px auto' }}>
                    <SearchInput placeholder="Search by title..." onSearch={setFilter} debounceMs={150} />
                </div>
            </div>

            {/* Only show book lists when user has searched */}
            {filter.trim() === '' ? (
                <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--gov-text-muted)' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '16px', opacity: 0.3 }}>📚</div>
                    <h3 style={{ marginBottom: '8px', color: 'var(--gov-text)' }}>Search for Books</h3>
                    <p>Enter a book title or ID in the search box above to find books in our catalog.</p>
                </div>
            ) : (
                <div className="grid-2">
                    <Card title="Available Now">
                        {availableBooks.length === 0 ? <p style={{ color: 'var(--gov-text-muted)' }}>No books available.</p> : (
                            <ul style={{ listStyle: 'none', padding: 0 }}>
                                {availableBooks.map(b => (
                                    <li key={b.id} style={{ padding: '12px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <span style={{ fontWeight: 600, display: 'block' }}>{b.title}</span>
                                            <small style={{ color: 'var(--gov-text-muted)' }}>
                                                {b.author ? `by ${b.author} ` : ''}
                                                <span style={{ opacity: 0.7 }}>({b.id})</span>
                                            </small>
                                        </div>
                                        <StatusBadge status="Available" />
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Card>

                    <Card title="Currently Untouchable">
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            {issuedBooks.map(b => (
                                <li key={b.id} style={{ padding: '12px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', opacity: 0.6, alignItems: 'center' }}>
                                    <div>
                                        <span style={{ display: 'block' }}>{b.title}</span>
                                        <small style={{ fontSize: '0.85em' }}>
                                            {b.author ? `by ${b.author}` : ''} ({b.id})
                                        </small>
                                    </div>
                                    <StatusBadge status="Unavailable" />
                                </li>
                            ))}
                        </ul>
                    </Card>
                </div>
            )}
        </div>
    );
}
