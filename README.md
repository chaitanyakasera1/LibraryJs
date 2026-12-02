# Library

A personal PDF library: log in, see your bookshelf, add PDFs, click one to read it.

**Stack:** React 18 + Vite 5 (plain JavaScript, no backend yet). PDF covers are rendered with pdf.js; the in-app reader is also built on pdf.js, so it works the same in Chrome, Safari and Firefox.

## Run it

Needs Node.js 18 or newer.

```bash
npm install
npm run dev
```

It opens http://localhost:5173 in your browser.

## How it works right now (assumptions)

- **Login / Signup are UI only.** Any input (even empty) takes you to the dashboard. The "logged in" user is kept in `localStorage`. Replace the functions in `src/lib/auth.js` with real API calls when the backend is ready.
- **PDFs are stored in your browser** (IndexedDB), so they stay after a reload but only in that browser on that computer. Each email gets its own shelf. Swap the functions in `src/lib/books.js` (`listBooks`, `getBook`, `addBook`, `deleteBook`) for API calls to move storage to a server.
- The shelf starts empty. Add PDFs with **+ Add PDF** or by dragging files onto the page. Hover a book to see its title or remove it.
- Clicking a book opens `/read/:id`, an in-app reader with page navigation, zoom, and it remembers the last page you read in each book.

## Files

```
src/
  lib/auth.js      mock login/signup/logout  <- backend hook
  lib/books.js     PDF storage (IndexedDB)    <- backend hook
  lib/pdf.js       pdf.js setup
  lib/cover.js     renders page 1 as the cover
  pages/Login.jsx, Signup.jsx, Dashboard.jsx, Reader.jsx
  styles.css
```
