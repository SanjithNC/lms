
import { useState } from 'react';
import { useLibraryState } from '../context/LibraryContext';
import { Button } from '../components/ui/Button';
import { Link } from 'react-router-dom';
import { Book } from '../domain/entities';

type SearchType = 'name' | 'number';

export default function BookSearchPage() {
    const library = useLibraryState();
    const [searchType, setSearchType] = useState<SearchType>('name');
    const [query, setQuery] = useState('');
    const [hasSearched, setHasSearched] = useState(false);
    const [results, setResults] = useState<Book[]>([]);

    const handleSearch = () => {
        if (!query.trim()) return;

        setHasSearched(true);
        const allBooks = library.getAllBooks();

        const filtered = allBooks.filter(book => {
            const q = query.toLowerCase();
            if (searchType === 'name') {
                return book.title.toLowerCase().includes(q);
            } else {
                return book.id.toLowerCase().includes(q);
            }
        });

        setResults(filtered);
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: 'var(--gov-bg-alt)',
            padding: '40px 20px',
            fontFamily: 'var(--font-primary)'
        }}>
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                    <h1 style={{ margin: 0, color: 'var(--gov-primary)', fontSize: '2rem' }}>Library Config</h1>
                    <Link to="/">
                        <Button variant="secondary">Back to Home</Button>
                    </Link>
                </div>

                <div style={{
                    background: 'white',
                    padding: '30px',
                    borderRadius: '8px',
                    boxShadow: 'var(--shadow-md)',
                    marginBottom: '40px'
                }}>
                    <h2 style={{ marginTop: 0, marginBottom: '20px', textAlign: 'center' }}>Book Search</h2>

                    <div style={{ display: 'flex', gap: '10px', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <select
                                value={searchType}
                                onChange={(e) => setSearchType(e.target.value as SearchType)}
                                style={{
                                    padding: '12px',
                                    borderRadius: '4px',
                                    border: '1px solid var(--border-light)',
                                    background: 'var(--gov-bg-alt)',
                                    minWidth: '150px'
                                }}
                            >
                                <option value="name">Book Name</option>
                                <option value="number">Book Number</option>
                            </select>

                            <input
                                type="text"
                                placeholder={searchType === 'name' ? "Enter book title..." : "Enter accession number..."}
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={handleKeyPress}
                                style={{
                                    flex: 1,
                                    padding: '12px',
                                    borderRadius: '4px',
                                    border: '1px solid var(--border-light)',
                                    fontSize: '1rem'
                                }}
                            />
                        </div>

                        <Button
                            onClick={handleSearch}
                            style={{ width: '100%', marginTop: '10px' }}
                        >
                            Search Library
                        </Button>
                    </div>
                </div>

                {hasSearched && (
                    <div>
                        <h3 style={{ borderBottom: '2px solid var(--border-light)', paddingBottom: '10px', marginBottom: '20px' }}>
                            Results ({results.length})
                        </h3>

                        {results.length === 0 ? (
                            <div style={{
                                textAlign: 'center',
                                padding: '40px',
                                background: 'white',
                                borderRadius: '8px',
                                color: 'var(--gov-text-muted)'
                            }}>
                                No books found matching your query.
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gap: '20px' }}>
                                {results.map(book => (
                                    <div key={book.id} style={{
                                        background: 'white',
                                        padding: '20px',
                                        borderRadius: '8px',
                                        borderLeft: `4px solid ${book.state === 'Available' ? 'var(--gov-success)' : 'var(--gov-warning)'}`,
                                        boxShadow: 'var(--shadow-sm)',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center'
                                    }}>
                                        <div>
                                            <h4 style={{ margin: '0 0 5px 0', fontSize: '1.2rem' }}>{book.title}</h4>
                                            <div style={{ color: 'var(--gov-text-muted)', fontSize: '0.9rem' }}>
                                                <span style={{ marginRight: '15px' }}><strong>ID:</strong> {book.id}</span>
                                                <span style={{ marginRight: '15px' }}><strong>Author:</strong> {book.author || 'N/A'}</span>
                                                <span><strong>Year:</strong> {book.publishingYear || 'N/A'}</span>
                                            </div>
                                        </div>
                                        <div style={{
                                            padding: '6px 12px',
                                            borderRadius: '20px',
                                            fontSize: '0.85rem',
                                            fontWeight: 600,
                                            background: book.state === 'Available' ? '#e8f5e9' : '#fff3e0',
                                            color: book.state === 'Available' ? 'var(--gov-success)' : 'var(--gov-warning)'
                                        }}>
                                            {book.state}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
