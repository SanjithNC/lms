import { useState } from 'react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useLibraryState } from '../context/LibraryContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { SearchInput } from '../components/ui/SearchInput';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Link } from 'react-router-dom';
import { Book } from '../domain/entities';

export default function StackRegisterPage() {
    const library = useLibraryState();
    const [filter, setFilter] = useState('');
    const [selectedBook, setSelectedBook] = useState<Book | null>(null);

    // Helper function to format dates
    const formatDate = (dateStr: string | undefined): string => {
        try {
            if (!dateStr) return '-';

            // Convert to string if it's a number
            const dateString = String(dateStr).trim();
            if (!dateString) return '-';

            // If it's already in a valid date format (YYYY-MM-DD or contains slashes/dashes)
            if (dateString.includes('-') || dateString.includes('/')) {
                try {
                    const date = new Date(dateString);
                    if (!isNaN(date.getTime())) {
                        return date.toLocaleDateString();
                    }
                } catch {
                    return dateString; // Return as-is if parsing fails
                }
            }

            // Handle numeric format like "122026" (MMDDYYYY or MDDYYYY)
            // Try to parse as MDDYYYY (e.g., 122026 = 1/2/2026) or MMDDYYYY (e.g., 12202026 = 12/20/2026)
            const numericDate = dateString.replace(/[^0-9]/g, '');

            if (numericDate.length === 6) {
                // Format: MMDDYY
                const month = numericDate.substring(0, 2);
                const day = numericDate.substring(2, 4);
                const year = '20' + numericDate.substring(4, 6);
                return `${month}/${day}/${year}`;
            } else if (numericDate.length === 7) {
                // Format: MDDYYYY (e.g., 122026 = 1/22/2026 or 3152026 = 3/15/2026)
                const month = numericDate.substring(0, 1);
                const day = numericDate.substring(1, 3);
                const year = numericDate.substring(3, 7);
                return `${month}/${day}/${year}`;
            } else if (numericDate.length === 8) {
                // Format: MMDDYYYY (e.g., 12202026 = 12/20/2026)
                const month = numericDate.substring(0, 2);
                const day = numericDate.substring(2, 4);
                const year = numericDate.substring(4, 8);
                return `${month}/${day}/${year}`;
            }

            // Return as-is if we can't parse it
            return dateString;
        } catch (error) {
            // If anything goes wrong, just return original or dash to prevent crashes
            console.error('Error formatting date:', dateStr, error);
            return dateStr ? String(dateStr) : '-';
        }
    };


    // Manual book entry form state - all fields
    const [newBookAccNo, setNewBookAccNo] = useState('');
    const [newBookTitle, setNewBookTitle] = useState('');
    const [newBookAuthor, setNewBookAuthor] = useState('');
    const [newBookCallNo, setNewBookCallNo] = useState('');
    const [newBookCallBgExt, setNewBookCallBgExt] = useState('');
    const [newBookVolume, setNewBookVolume] = useState('');
    const [newBookEdition, setNewBookEdition] = useState('');
    const [newBookPrice, setNewBookPrice] = useState('');
    const [newBookPublisher, setNewBookPublisher] = useState('');
    const [newBookPubPlace, setNewBookPubPlace] = useState('');
    const [newBookPubYear, setNewBookPubYear] = useState('');
    const [newBookSupplier, setNewBookSupplier] = useState('');
    const [newBookSupPlace, setNewBookSupPlace] = useState('');
    const [newBookBillDate, setNewBookBillDate] = useState('');
    const [newBookDateEntry, setNewBookDateEntry] = useState('');
    const [newBookDept, setNewBookDept] = useState('');
    const [newBookCopies, setNewBookCopies] = useState('');
    const [newBookIsRef, setNewBookIsRef] = useState(false);
    const [newBookIsShifted, setNewBookIsShifted] = useState(false);

    // Modal state
    const [showAddBookModal, setShowAddBookModal] = useState(false);


    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 100;

    // Filter logic - show all books by default, filter when search term is entered
    const filteredBooks = library.getAllBooks().filter(b =>
        !filter.trim() ||
        b.title.toLowerCase().includes(filter.toLowerCase()) ||
        b.id.toLowerCase().includes(filter.toLowerCase()) ||
        (b.author && b.author.toLowerCase().includes(filter.toLowerCase()))
    );

    // Calculate pagination slices
    const totalPages = Math.ceil(filteredBooks.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const displayedBooks = filteredBooks.slice(startIndex, startIndex + itemsPerPage);

    // Reset to page 1 when filter changes
    if (currentPage > 1 && displayedBooks.length === 0 && filteredBooks.length > 0) {
        setCurrentPage(1);
    }

    // --- PREVIEW STATE ---
    const [previewData, setPreviewData] = useState<{
        headers: string[];
        rows: any[];
        mappedCount: number;
        totalCount: number;
        sample: any;
    } | null>(null);

    // Manual book add handler
    const handleAddBook = () => {
        if (!newBookAccNo || !newBookTitle) {
            alert('Accession Number and Title are required.');
            return;
        }

        // Check if book with this accession number already exists
        const existingBook = library.getAllBooks().find(b => b.id === newBookAccNo);
        if (existingBook) {
            alert(`A book with Accession Number "${newBookAccNo}" already exists.`);
            return;
        }

        try {
            const newBook = new Book(
                newBookAccNo,
                newBookTitle,
                newBookAuthor || undefined,
                newBookCallNo || undefined,
                newBookCallBgExt || undefined,
                newBookVolume || undefined,
                newBookEdition || undefined,
                newBookPrice ? parseFloat(newBookPrice) : undefined,
                newBookPublisher || undefined,
                newBookPubPlace || undefined,
                newBookPubYear || undefined,
                newBookSupplier || undefined,
                newBookSupPlace || undefined,
                newBookBillDate || undefined,
                newBookDateEntry || undefined,
                newBookDept || undefined,
                newBookCopies ? parseInt(newBookCopies) : undefined,
                newBookIsRef,
                newBookIsShifted
            );
            library.addBook(newBook);

            // Clear all form fields
            setNewBookAccNo('');
            setNewBookTitle('');
            setNewBookAuthor('');
            setNewBookCallNo('');
            setNewBookCallBgExt('');
            setNewBookVolume('');
            setNewBookEdition('');
            setNewBookPrice('');
            setNewBookPublisher('');
            setNewBookPubPlace('');
            setNewBookPubYear('');
            setNewBookSupplier('');
            setNewBookSupPlace('');
            setNewBookBillDate('');
            setNewBookDateEntry('');
            setNewBookDept('');
            setNewBookCopies('');
            setNewBookIsRef(false);
            setNewBookIsShifted(false);

            alert(`Book "${newBookTitle}" added successfully!`);
        } catch (error: any) {
            alert(`Failed to add book: ${error.message}`);
        }
    };

    const handleBookImportCheck = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const data = evt.target?.result;
                let rows: any[] = [];
                let headers: string[] = [];

                if (file.name.endsWith('.csv')) {
                    const text = data as string;
                    const lines = text.split('\n').filter(l => l.trim());
                    headers = lines[0].split(',').map(h => h.trim());
                    for (let i = 1; i < lines.length; i++) {
                        const values = lines[i].split(',').map(v => v.trim());
                        const row: any = {};
                        headers.forEach((h, idx) => row[h] = values[idx]);
                        rows.push(row);
                    }
                } else {
                    console.log('Reading Excel file:', file.name);
                    const workbook = XLSX.read(data, { type: 'binary' });
                    console.log('Workbook sheets:', workbook.SheetNames);
                    const sheetName = workbook.SheetNames[0];
                    rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
                    console.log('Parsed rows:', rows.length);
                    if (rows.length > 0) {
                        headers = Object.keys(rows[0]);
                        console.log('Headers found:', headers);
                        console.log('First row sample:', rows[0]);
                    }
                }

                // Analyze first row for mapping
                const rowSample = rows[0] || {};

                // Helper to find a key
                const findKey = (row: any, candidates: string[]) => {
                    const keys = Object.keys(row);
                    for (const candidate of candidates) {
                        const normalizedCandidate = candidate.toLowerCase().replace(/[^a-z0-9]/g, '');
                        const match = keys.find(k => k.toLowerCase().replace(/[^a-z0-9]/g, '') === normalizedCandidate);
                        if (match) return match;
                    }
                    return null;
                };

                const titleKey = findKey(rowSample, ['Title', 'Book Name', 'Title of The Book', 'Name of the Book']);
                console.log('Title key found:', titleKey);

                // Set Preview
                setPreviewData({
                    headers,
                    rows,
                    mappedCount: rows.filter((r: any) => titleKey && r[titleKey]).length,
                    totalCount: rows.length,
                    sample: rowSample
                });

                // Clear input
                e.target.value = '';

            } catch (error: any) {
                alert(`Pre-scan failed: ${error.message}`);
            }
        };

        if (file.name.endsWith('.csv')) {
            reader.readAsText(file);
        } else {
            reader.readAsBinaryString(file);
        }
    };

    const confirmImport = () => {
        if (!previewData) return;
        const { rows } = previewData;

        // Mapping Logic
        const headerKeys = rows.length > 0 ? Object.keys(rows[0]) : [];

        // Very Robust Key Finder (Fuzzy Matching)
        const findKey = (candidates: string[]) => {
            const normalize = (s: string) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
            const normalizedCandidates = candidates.map(normalize);

            // Search dynamically in headerKeys using normalization
            const matchIndex = headerKeys.findIndex(h => normalizedCandidates.includes(normalize(h)));
            return matchIndex >= 0 ? headerKeys[matchIndex] : undefined;
        };

        const titleKey = findKey(['TITLE', 'BOOK NAME', 'NAME OF THE BOOK', 'BOOK TITLE', 'NAME', 'PARTICULARS', 'TITLE OF THE BOOK']);
        const accKey = findKey(['ACC NO', 'ACCESSION NO', 'ACCESSION NUMBER', 'ACC.', 'ACC', 'ACC NO..', 'ACC NO._L']);
        const authorKey = findKey(['AUTHOR', 'NAME OF THE AUTHOR']);
        const callNoKey = findKey(['CALL NO', 'CALL NUMBER', 'CALL NO.']);
        const callExtKey = findKey(['CALL EXTENSION', 'CALL EXT', 'CALL BG EXTENSION']);
        const volKey = findKey(['VOLUME', 'VOL']);
        const edKey = findKey(['EDITION', 'ED']);
        const priceKey = findKey(['PRICE', 'COST']);
        const pubKey = findKey(['PUBLISHER', 'NAME OF THE PUBLISHER', 'NAME OF PUBLISHER']);
        const pubPlaceKey = findKey(['PUBLISHER PLACE', 'PLACE OF THE PUBLISHER']);
        const yearKey = findKey(['YEAR', 'YEAR PUBLISHED', 'PUBLISHING YEAR']);
        const supplierKey = findKey(['SUPPLIER', 'SOURCE']);
        const supplierPlaceKey = findKey(['SUPPLIER PLACE', 'SUP. PLACE', 'SUP PLACE']);
        const billDateKey = findKey(['BILL DATE', 'BILL DATE.']);
        const entryDateKey = findKey(['DATE OF ENTRY', 'ENTRY DATE']);
        const deptKey = findKey(['DEPARTMENT', 'DEPT']);
        const copiesKey = findKey(['COPIES', 'NO OF COPIES']);
        const refKey = findKey(['REFERENCE', 'REF', 'IS REFERENCE', 'REFERENCE BOOK']);
        const statusKey = findKey(['STATUS', 'SHIFTED STATUS']);

        const booksToAdd: any[] = [];
        let imported = 0;
        let skipped = 0;

        rows.forEach((row) => {
            const title = titleKey ? row[titleKey] : undefined;
            const accNo = accKey ? row[accKey] : undefined;

            if (title && String(title).trim()) {
                const id = accNo ? String(accNo).trim() : 'b' + Math.floor(Math.random() * 10000);

                // NO STATUS OVERWRITE: Defaults to Available. 'Status' maps to isShifted.
                const book = new Book(
                    id,
                    String(title).trim(),
                    // Detailed Meta-Data Mapping
                    authorKey ? row[authorKey] : undefined,
                    callNoKey ? row[callNoKey] : undefined,
                    callExtKey ? row[callExtKey] : undefined,
                    volKey ? row[volKey] : undefined,
                    edKey ? row[edKey] : undefined,
                    priceKey ? Number(row[priceKey]) : undefined,
                    pubKey ? row[pubKey] : undefined,
                    pubPlaceKey ? row[pubPlaceKey] : undefined,
                    yearKey ? row[yearKey] : undefined,
                    supplierKey ? row[supplierKey] : undefined,
                    supplierPlaceKey ? row[supplierPlaceKey] : undefined,
                    billDateKey ? row[billDateKey] : undefined,
                    entryDateKey ? row[entryDateKey] : undefined,
                    deptKey ? row[deptKey] : undefined,
                    copiesKey ? Number(row[copiesKey]) : 1,
                    refKey ? (String(row[refKey]).trim().toUpperCase() === 'S') : false,
                    statusKey ? String(row[statusKey]).toLowerCase().includes('shifted') && !String(row[statusKey]).toLowerCase().includes('not') : false
                );

                booksToAdd.push(book);
                imported++;
            } else {
                skipped++;
            }
        });

        if (booksToAdd.length > 0) {
            // Use BULK add - this will trigger saveBooks() which is efficient
            library.addBooks(booksToAdd).then(() => {
                alert(`Import Complete!\nImported: ${imported} books\nSkipped: ${skipped} rows`);
                setPreviewData(null); // Close modal
            });
        } else {
            alert(`No valid books found.\n\nDetected Columns:\n${headerKeys.join(', ')}\n\nRequired: 'Title' or 'Book Name'.`);
            setPreviewData(null);
        }
    };

    const getExportData = () => {
        return filteredBooks.map(b => ({
            'Acc No': b.id,
            'Title': b.title,
            'Author': b.author || '',
            'Status': b.state,
            'Publisher': b.publisher || '',
            'Year': b.publishingYear || '',
            'Price': b.price || '',
            'Call No': b.callNo || '',
            'Edition': b.edition || '',
            'Volume': b.volume || '',
            'Supplier': b.supplier || '',
            'Bill Date': formatDate(b.billDate),
            'Department': b.department || '',
            'Entry Date': formatDate(b.dateOfEntry),
            'Reference': b.isReference ? 'Yes' : 'No'
        }));
    };

    const handleExcelExport = () => {
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(getExportData());
        XLSX.utils.book_append_sheet(wb, ws, "Stack Register");
        XLSX.writeFile(wb, "Stack_Register_Export.xlsx");
    };

    const handleCSVExport = () => {
        const ws = XLSX.utils.json_to_sheet(getExportData());
        const csv = XLSX.utils.sheet_to_csv(ws);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", "Stack_Register_Export.csv");
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handlePDFExport = () => {
        const doc = new jsPDF({ orientation: 'landscape' });

        autoTable(doc, {
            head: [['Acc', 'Title', 'Author', 'Publisher', 'Year', 'Price', 'Call No', 'Dept', 'Status']],
            body: filteredBooks.map(b => [
                b.id,
                b.title.substring(0, 30), // Truncate title for PDF
                b.author || '',
                b.publisher || '',
                b.publishingYear || '',
                b.price || '',
                b.callNo || '',
                b.department || '',
                b.state
            ]),
            styles: { fontSize: 8 },
            headStyles: { fillColor: [41, 128, 185] },
        });

        doc.save('Stack_Register_Export.pdf');
    };

    // Migration function to convert bill dates in stored books
    const migrateDateFormats = async () => {
        const confirmed = window.confirm(
            'This will convert all bill dates and entry dates from numeric format (like 122026) to readable format (like 1/22/2026).\n\n' +
            'This operation will update all books in the database.\n\n' +
            'Do you want to proceed?'
        );

        if (!confirmed) return;

        try {
            const allBooks = library.getAllBooks();
            let updatedCount = 0;

            // Create updated books with formatted dates
            const updatedBooks = allBooks.map(book => {
                let needsUpdate = false;

                // Check if billDate or dateOfEntry need formatting
                const billDate = book.billDate;
                const entryDate = book.dateOfEntry;

                // Convert to string for checking (in case they're stored as numbers)
                const billDateStr = billDate ? String(billDate) : '';
                const entryDateStr = entryDate ? String(entryDate) : '';

                // Only format if it looks like a numeric date (no slashes or dashes)
                const shouldFormatBillDate = billDateStr && !billDateStr.includes('/') && !billDateStr.includes('-');
                const shouldFormatEntryDate = entryDateStr && !entryDateStr.includes('/') && !entryDateStr.includes('-');

                if (shouldFormatBillDate || shouldFormatEntryDate) {
                    needsUpdate = true;
                    updatedCount++;
                }

                if (needsUpdate) {
                    // Create a new Book instance with formatted dates
                    return new Book(
                        book.id,
                        book.title,
                        book.author,
                        book.callNo,
                        book.callBgExtension,
                        book.volume,
                        book.edition,
                        book.price,
                        book.publisher,
                        book.publisherPlace,
                        book.publishingYear,
                        book.supplier,
                        book.supplierPlace,
                        shouldFormatBillDate ? formatDate(billDateStr) : billDate,
                        shouldFormatEntryDate ? formatDate(entryDateStr) : entryDate,
                        book.department,
                        book.copies,
                        book.isReference,
                        book.isShifted
                    );
                }

                return book;
            });

            // Save all books back (this will update the ones that changed)
            await library.addBooks(updatedBooks);

            alert(`Migration complete!\n\nUpdated ${updatedCount} books with new date formats.`);
        } catch (error: any) {
            alert(`Migration failed: ${error.message}`);
            console.error('Migration error:', error);
        }
    };


    return (
        <div className="container" style={{ maxWidth: '100%', padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div>
                    <h1>Stack Register</h1>
                    <p style={{ color: 'var(--gov-text-muted)' }}>Complete Library Catalog</p>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    {/* Exports... */}
                    <div style={{ textAlign: 'right', display: 'flex', gap: '8px' }}>
                        <Button onClick={handleCSVExport} style={{ background: 'var(--gov-secondary)', borderColor: 'var(--gov-secondary)' }}>CSV</Button>
                        <Button onClick={handleExcelExport} style={{ background: 'var(--gov-success)', borderColor: 'var(--gov-success)' }}>Excel</Button>
                        <Button onClick={handlePDFExport} style={{ background: '#e74c3c', borderColor: '#c0392b' }}>PDF</Button>

                        <Button
                            onClick={() => setShowAddBookModal(true)}
                            style={{ background: 'var(--gov-primary)', borderColor: 'var(--gov-primary)' }}
                        >
                            ➕ Add Book
                        </Button>

                        <Button
                            onClick={migrateDateFormats}
                            style={{ background: '#ff9800', borderColor: '#f57c00', color: 'white' }}
                            title="Convert all bill dates from numeric format (122026) to readable format (1/22/2026)"
                        >
                            🔄 Migrate Dates
                        </Button>

                        <label htmlFor="import-file" className="button" style={{
                            cursor: 'pointer', background: 'white', border: '1px solid var(--border-light)',
                            padding: '8px 16px', borderRadius: '4px', fontSize: '0.9rem'
                        }}>
                            Import Excel / CSV
                        </label>
                        <input id="import-file" type="file" accept=".xlsx,.xls,.csv" onChange={handleBookImportCheck} style={{ display: 'none' }} />
                    </div>
                    <Link to="/admin"><Button variant="secondary">Back to Dashboard</Button></Link>
                </div>
            </div>

            {/* Preview Modal Overlay */}
            {previewData && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 1000,
                    display: 'flex', justifyContent: 'center', alignItems: 'center'
                }}>
                    <div style={{
                        background: 'white', padding: '24px', borderRadius: '8px',
                        maxWidth: '600px', width: '90%', maxHeight: '80vh', overflowY: 'auto'
                    }}>
                        <h3>Confirm Import</h3>
                        <p>Total Rows Found: <strong>{previewData.totalCount}</strong></p>
                        <p>Valid Books (Title matched): <strong>{previewData.mappedCount}</strong></p>

                        <div style={{ background: '#f5f5f5', padding: '12px', margin: '16px 0', fontSize: '0.85rem' }}>
                            <h4>Sample Row Mapping:</h4>
                            <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(previewData.sample, null, 2)}</pre>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                            <Button variant="secondary" onClick={() => setPreviewData(null)}>Cancel</Button>
                            <Button onClick={confirmImport}>Import {previewData.mappedCount} Books</Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Book Modal */}
            {showAddBookModal && (
                <div
                    style={{
                        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                        backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 1000,
                        display: 'flex', justifyContent: 'center', alignItems: 'center',
                        padding: '20px'
                    }}
                    onClick={() => setShowAddBookModal(false)}
                >
                    <div
                        style={{
                            background: 'white', padding: '24px', borderRadius: '8px',
                            maxWidth: '900px', width: '100%', maxHeight: '90vh', overflowY: 'auto'
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ margin: 0 }}>➕ Add New Book</h2>
                            <button
                                onClick={() => setShowAddBookModal(false)}
                                style={{
                                    background: 'none', border: 'none', fontSize: '24px',
                                    cursor: 'pointer', padding: '4px 8px', color: '#666'
                                }}
                            >
                                ✕
                            </button>
                        </div>

                        <div style={{ display: 'flex', gap: '12px', flexDirection: 'column' }}>
                            {/* Row 1: Accession Number + Title */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '8px' }}>
                                <input
                                    placeholder="Accession Number *"
                                    value={newBookAccNo}
                                    onChange={e => setNewBookAccNo(e.target.value)}
                                    style={{ padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px' }}
                                />
                                <input
                                    placeholder="Title *"
                                    value={newBookTitle}
                                    onChange={e => setNewBookTitle(e.target.value)}
                                    style={{ padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px' }}
                                />
                            </div>

                            {/* Row 2: Author + Call Number + Call Bg Extension */}
                            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '8px' }}>
                                <input
                                    placeholder="Author"
                                    value={newBookAuthor}
                                    onChange={e => setNewBookAuthor(e.target.value)}
                                    style={{ padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px' }}
                                />
                                <input
                                    placeholder="Call Number"
                                    value={newBookCallNo}
                                    onChange={e => setNewBookCallNo(e.target.value)}
                                    style={{ padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px' }}
                                />
                                <input
                                    placeholder="Call Bg Ext"
                                    value={newBookCallBgExt}
                                    onChange={e => setNewBookCallBgExt(e.target.value)}
                                    style={{ padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px' }}
                                />
                            </div>

                            {/* Row 3: Volume + Edition + Copies + Price */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '8px' }}>
                                <input
                                    placeholder="Volume"
                                    value={newBookVolume}
                                    onChange={e => setNewBookVolume(e.target.value)}
                                    style={{ padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px' }}
                                />
                                <input
                                    placeholder="Edition"
                                    value={newBookEdition}
                                    onChange={e => setNewBookEdition(e.target.value)}
                                    style={{ padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px' }}
                                />
                                <input
                                    placeholder="Copies"
                                    type="number"
                                    value={newBookCopies}
                                    onChange={e => setNewBookCopies(e.target.value)}
                                    style={{ padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px' }}
                                />
                                <input
                                    placeholder="Price (₹)"
                                    type="number"
                                    step="0.01"
                                    value={newBookPrice}
                                    onChange={e => setNewBookPrice(e.target.value)}
                                    style={{ padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px' }}
                                />
                            </div>

                            {/* Row 4: Publisher + Publisher Place + Publishing Year */}
                            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '8px' }}>
                                <input
                                    placeholder="Publisher"
                                    value={newBookPublisher}
                                    onChange={e => setNewBookPublisher(e.target.value)}
                                    style={{ padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px' }}
                                />
                                <input
                                    placeholder="Publisher Place"
                                    value={newBookPubPlace}
                                    onChange={e => setNewBookPubPlace(e.target.value)}
                                    style={{ padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px' }}
                                />
                                <input
                                    placeholder="Pub. Year"
                                    value={newBookPubYear}
                                    onChange={e => setNewBookPubYear(e.target.value)}
                                    style={{ padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px' }}
                                />
                            </div>

                            {/* Row 5: Supplier + Supplier Place + Department */}
                            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '8px' }}>
                                <input
                                    placeholder="Supplier"
                                    value={newBookSupplier}
                                    onChange={e => setNewBookSupplier(e.target.value)}
                                    style={{ padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px' }}
                                />
                                <input
                                    placeholder="Supplier Place"
                                    value={newBookSupPlace}
                                    onChange={e => setNewBookSupPlace(e.target.value)}
                                    style={{ padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px' }}
                                />
                                <input
                                    placeholder="Department"
                                    value={newBookDept}
                                    onChange={e => setNewBookDept(e.target.value)}
                                    style={{ padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px' }}
                                />
                            </div>

                            {/* Row 6: Bill Date + Date of Entry + Checkboxes */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '8px', alignItems: 'center' }}>
                                <input
                                    placeholder="Bill Date"
                                    type="date"
                                    value={newBookBillDate}
                                    onChange={e => setNewBookBillDate(e.target.value)}
                                    style={{ padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px' }}
                                />
                                <input
                                    placeholder="Date of Entry"
                                    type="date"
                                    value={newBookDateEntry}
                                    onChange={e => setNewBookDateEntry(e.target.value)}
                                    style={{ padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px' }}
                                />
                                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px' }}>
                                    <input
                                        type="checkbox"
                                        checked={newBookIsRef}
                                        onChange={e => setNewBookIsRef(e.target.checked)}
                                    />
                                    <span style={{ fontSize: '0.9rem' }}>Reference</span>
                                </label>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px' }}>
                                    <input
                                        type="checkbox"
                                        checked={newBookIsShifted}
                                        onChange={e => setNewBookIsShifted(e.target.checked)}
                                    />
                                    <span style={{ fontSize: '0.9rem' }}>Shifted</span>
                                </label>
                            </div>

                            {/* Action Row */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--border-light)' }}>
                                <small style={{ color: 'var(--gov-text-muted)' }}>
                                    * Required fields
                                </small>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <Button variant="secondary" onClick={() => setShowAddBookModal(false)}>Cancel</Button>
                                    <Button
                                        onClick={() => {
                                            handleAddBook();
                                            setShowAddBookModal(false);
                                        }}
                                        style={{ minWidth: '140px' }}
                                    >
                                        Add Book
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <Card title={`Total Books: ${filteredBooks.length}`}>
                <div style={{ marginBottom: '20px', maxWidth: '400px' }}>
                    <SearchInput placeholder="Search by Title, Author, or Acc No..." value={filter} onSearch={setFilter} />
                </div>
                <div style={{ overflowX: 'auto', border: '1px solid var(--border-light)', borderRadius: '4px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                        <thead style={{ background: 'var(--gov-bg-alt)', borderBottom: '2px solid var(--border-light)' }}>
                            <tr>
                                <th style={{ padding: '12px', textAlign: 'left', width: '15%' }}>Acc No</th>
                                <th style={{ padding: '12px', textAlign: 'left', width: '45%' }}>Title</th>
                                <th style={{ padding: '12px', textAlign: 'left', width: '25%' }}>Author</th>
                                <th style={{ padding: '12px', textAlign: 'left', width: '15%' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {displayedBooks.map((b, idx) => (
                                <tr
                                    key={b.id}
                                    onClick={() => setSelectedBook(b)}
                                    style={{
                                        borderBottom: '1px solid var(--border-light)',
                                        background: idx % 2 === 0 ? 'white' : 'var(--gov-bg-alt)',
                                        cursor: 'pointer',
                                        transition: 'background 0.2s'
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = '#f0f7ff'}
                                    onMouseLeave={(e) => e.currentTarget.style.background = idx % 2 === 0 ? 'white' : 'var(--gov-bg-alt)'}
                                >
                                    <td style={{ padding: '10px' }}><strong>{b.id}</strong></td>
                                    <td style={{ padding: '10px' }}>{b.title}</td>
                                    <td style={{ padding: '10px' }}>{b.author || '-'}</td>
                                    <td style={{ padding: '10px' }}><StatusBadge status={b.state} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                {filteredBooks.length > 0 && (
                    <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ color: 'var(--gov-text-muted)', fontSize: '0.9rem' }}>
                            Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, filteredBooks.length)} of {filteredBooks.length} books
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <Button variant="secondary" disabled={currentPage === 1} onClick={() => setCurrentPage(p => Math.max(1, p - 1))}>Previous</Button>
                            <span style={{ display: 'flex', alignItems: 'center', padding: '0 8px', fontWeight: 600 }}>
                                Page {currentPage} of {totalPages || 1}
                            </span>
                            <Button variant="secondary" disabled={currentPage >= totalPages} onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}>Next</Button>
                        </div>
                    </div>
                )}
            </Card>

            {/* Book Detail Modal */}
            {selectedBook && (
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
                    onClick={() => setSelectedBook(null)}
                >
                    <div
                        style={{
                            background: 'white',
                            borderRadius: '8px',
                            padding: '24px',
                            maxWidth: '600px',
                            width: '90%',
                            maxHeight: '80vh',
                            overflowY: 'auto',
                            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '2px solid var(--gov-primary)', paddingBottom: '12px' }}>
                            <h2 style={{ margin: 0, color: 'var(--gov-primary)' }}>Book Details</h2>
                            <button
                                onClick={() => setSelectedBook(null)}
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

                        <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: '12px', fontSize: '0.9rem' }}>
                            <div style={{ fontWeight: 600, color: '#555' }}>Acc No:</div>
                            <div><strong>{selectedBook.id}</strong></div>

                            <div style={{ fontWeight: 600, color: '#555' }}>Title:</div>
                            <div>{selectedBook.title}</div>

                            <div style={{ fontWeight: 600, color: '#555' }}>Author:</div>
                            <div>{selectedBook.author || '-'}</div>

                            <div style={{ fontWeight: 600, color: '#555' }}>Status:</div>
                            <div><StatusBadge status={selectedBook.state} /></div>

                            <div style={{ fontWeight: 600, color: '#555' }}>Publisher:</div>
                            <div>{selectedBook.publisher || '-'}</div>

                            <div style={{ fontWeight: 600, color: '#555' }}>Publisher Place:</div>
                            <div>{selectedBook.publisherPlace || '-'}</div>

                            <div style={{ fontWeight: 600, color: '#555' }}>Publishing Year:</div>
                            <div>{selectedBook.publishingYear || '-'}</div>

                            <div style={{ fontWeight: 600, color: '#555' }}>Price:</div>
                            <div>{selectedBook.price ? `$${selectedBook.price}` : '-'}</div>

                            <div style={{ fontWeight: 600, color: '#555' }}>Call No:</div>
                            <div>{selectedBook.callNo || '-'}</div>

                            <div style={{ fontWeight: 600, color: '#555' }}>Edition:</div>
                            <div>{selectedBook.edition || '-'}</div>

                            <div style={{ fontWeight: 600, color: '#555' }}>Volume:</div>
                            <div>{selectedBook.volume || '-'}</div>

                            <div style={{ fontWeight: 600, color: '#555' }}>Copies:</div>
                            <div>{selectedBook.copies || 1}</div>

                            <div style={{ fontWeight: 600, color: '#555' }}>Supplier:</div>
                            <div>{selectedBook.supplier || '-'}</div>

                            <div style={{ fontWeight: 600, color: '#555' }}>Supplier Place:</div>
                            <div>{selectedBook.supplierPlace || '-'}</div>

                            <div style={{ fontWeight: 600, color: '#555' }}>Bill Date:</div>
                            <div>{formatDate(selectedBook.billDate)}</div>

                            <div style={{ fontWeight: 600, color: '#555' }}>Department:</div>
                            <div>{selectedBook.department || '-'}</div>

                            <div style={{ fontWeight: 600, color: '#555' }}>Entry Date:</div>
                            <div>{formatDate(selectedBook.dateOfEntry)}</div>

                            <div style={{ fontWeight: 600, color: '#555' }}>Reference:</div>
                            <div>{selectedBook.isReference ? 'Yes' : 'No'}</div>

                            <div style={{ fontWeight: 600, color: '#555' }}>Shifted:</div>
                            <div>{selectedBook.isShifted ? 'Yes' : 'No'}</div>
                        </div>

                        <div style={{ marginTop: '20px', textAlign: 'right' }}>
                            <Button onClick={() => setSelectedBook(null)}>Close</Button>
                        </div>
                    </div>
                </div>
            )}
        </div >
    );
}
