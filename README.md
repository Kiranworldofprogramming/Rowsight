# Row by row

Open a spreadsheet or data file and read it one row at a time. Everything happens in your browser; files are never uploaded.

**Formats:** Excel (.xlsx .xls .xlsm .ods), CSV, TSV, JSON, JSON Lines, YAML, Markdown tables, XML.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # unit tests (vitest)
npm run build && npm start   # production build (the installable/offline app only works here)
```

## Features

- **Finding rows:** search every column (`/`), filters, sort, jump palette (`Ctrl+K`), list sidebar (resizable, `S`).
- **Studying:** shuffle, random row (`X`), auto-advance, star (`B`), reviewed (`R`), notes, progress. Saved per file in the browser, along with your last row.
- **Viewing:** card, table (fast for big files), compare and animated list views (`1` `2` `3` `4`); hide, reorder and pick a title column; clickable links and emails, image previews, formatted numbers and dates, code blocks.
- **Summary:** counts, unique values, min/max/average/median and top values for any column.
- **Export:** current view or all rows, as CSV, JSON or Excel.
- **Loading:** drop a file, paste text, or load from a link (the server must allow cross-origin requests). Header row, separator and encoding options. Large files are parsed in a background worker with a progress bar.
- **Comfort:** light/dark/system theme, text size, spacing, focus mode (`F`), print the current row (`P`), `?` for all shortcuts.
- **Installable:** works as an app and offline after the first visit (production build).

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. On vercel.com choose **Add New → Project**, import the repository.
3. Keep the defaults (Framework: Next.js, build command `next build`) and press **Deploy**.

No environment variables are needed. Every push to `main` redeploys automatically.
Any static host that can run `next build` works the same way.

## Tests and CI

`.github/workflows/ci.yml` runs `npm test` and `npm run build` on every push and pull request.

## Notes

- Saved data (marks, notes, columns, last row) lives in your browser's local storage, keyed by file name, sheet and size.
- Excel files use the SheetJS community build (`xlsx@0.18.5`).
