import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, logout } from '../lib/auth.js';
import { addBook, deleteBook, listBooks } from '../lib/books.js';
import { makeCover } from '../lib/cover.js';

const PER_SHELF = 6;
const SPINE_COLORS = ['#8b3a3a', '#2f5d62', '#5b4b8a', '#a0522d', '#3d5a80', '#6b705c'];

function chunk(list, n) {
  const rows = [];
  for (let i = 0; i < list.length; i += n) rows.push(list.slice(i, i + n));
  return rows;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const fileInput = useRef(null);
  const [books, setBooks] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    listBooks(user.email).then(setBooks);
  }, [user.email]);

  async function onFiles(files) {
    setError('');
    const pdfs = [...files].filter((f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name));
    if (pdfs.length < files.length) setError('Only PDF files can be added.');
    if (!pdfs.length) return;
    setBusy(true);
    try {
      for (const f of pdfs) {
        const cover = await makeCover(f);
        const book = await addBook(user.email, f, cover);
        setBooks((prev) => [...prev, book]);
      }
    } catch (err) {
      setError('Could not save the PDF: ' + err.message);
    } finally {
      setBusy(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  }

  async function onDelete(e, book) {
    e.stopPropagation();
    if (!confirm(`Remove "${book.title}" from your shelf?`)) return;
    await deleteBook(book.id);
    setBooks((prev) => prev.filter((b) => b.id !== book.id));
  }

  function onLogout() {
    logout();
    navigate('/login');
  }

  // Always show at least 2 shelves so an empty library still looks like a bookcase.
  const rows = chunk(books, PER_SHELF);
  while (rows.length < 2) rows.push([]);

  return (
    <div
      className="dashboard"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        onFiles(e.dataTransfer.files);
      }}
    >
      <header className="topbar">
        <div className="brand">📚 Library</div>
        <div className="topbar-right">
          <span className="muted">Hi, {user.name}</span>
          <button className="btn primary" onClick={() => fileInput.current.click()} disabled={busy}>
            {busy ? 'Adding…' : '+ Add PDF'}
          </button>
          <button className="btn" onClick={onLogout}>Log out</button>
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          hidden
          onChange={(e) => onFiles(e.target.files)}
        />
      </header>

      <main className="content">
        <h2>My shelf</h2>
        {error && <p className="error">{error}</p>}
        {books.length === 0 && (
          <p className="muted empty-hint">Your shelf is empty. Click “+ Add PDF” or drop PDF files here.</p>
        )}

        <div className="bookcase">
          {rows.map((row, i) => (
            <div className="shelf" key={i}>
              <div className="shelf-books">
                {row.map((book, j) => (
                  <div
                    key={book.id}
                    className="book"
                    title={book.title}
                    onClick={() => navigate(`/read/${book.id}`)}
                    style={{ '--spine': SPINE_COLORS[(i * PER_SHELF + j) % SPINE_COLORS.length] }}
                  >
                    {book.cover ? (
                      <img src={book.cover} alt={book.title} />
                    ) : (
                      <div className="spine-title">{book.title}</div>
                    )}
                    <button className="remove" title="Remove" onClick={(e) => onDelete(e, book)}>×</button>
                    <div className="book-label">{book.title}</div>
                  </div>
                ))}
              </div>
              <div className="plank" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
