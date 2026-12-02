// Book storage — for now PDFs are saved in the browser's IndexedDB,
// so they survive page reloads but stay on this browser only.
// When the backend exists, swap these functions for API calls.
const DB_NAME = 'library';
const STORE = 'books';

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(STORE, { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx(mode, fn) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const result = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(result.result ?? result);
    t.onerror = () => reject(t.error);
  });
}

// Each user (by email) gets their own shelf.
export async function listBooks(owner) {
  const all = await tx('readonly', (s) => s.getAll());
  return all
    .filter((b) => b.owner === owner)
    .sort((a, b) => a.addedAt - b.addedAt)
    .map(({ file, ...meta }) => meta);
}

export async function getBook(id) {
  return tx('readonly', (s) => s.get(id));
}

export async function addBook(owner, file, cover) {
  const book = {
    id: crypto.randomUUID(),
    owner,
    title: file.name.replace(/\.pdf$/i, ''),
    size: file.size,
    addedAt: Date.now(),
    cover, // data URL of page 1, or null
    file, // the PDF Blob itself
  };
  await tx('readwrite', (s) => s.put(book));
  const { file: _f, ...meta } = book;
  return meta;
}

export async function deleteBook(id) {
  await tx('readwrite', (s) => s.delete(id));
}
