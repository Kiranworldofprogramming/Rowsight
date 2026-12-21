"use client";

import Link from "next/link";
import useSpreadsheet from "../hooks/useSpreadsheet";
import { getFormat } from "../lib/formats";
import FileDropzone from "./FileDropzone";
import FormatTabs from "./FormatTabs";
import ImportOptions from "./ImportOptions";
import PasteLoader from "./PasteLoader";
import LoadedViewer from "./LoadedViewer";

export default function Viewer({ formatKey }) {
  const format = getFormat(formatKey);
  const sheet = useSpreadsheet(format);

  if (!sheet.isLoaded) {
    return (
      <main className="shell">
        <Link href="/" className="back">← Back to home</Link>
        <FormatTabs current={formatKey} />
        <h1 className="title">Read {format.article} {format.label} file one row at a time</h1>
        <FileDropzone format={format} onFile={sheet.loadFile} error={sheet.error} loading={sheet.loading} />
        <details className="more">
          <summary>Import options</summary>
          <ImportOptions format={format} value={sheet.options} onChange={sheet.setOptions} />
        </details>
        <details className="more">
          <summary>Paste text or load from a link</summary>
          <PasteLoader format={format} onText={sheet.loadText} onUrl={sheet.loadUrl} busy={Boolean(sheet.loading)} />
        </details>
        <p className="note">Your file is read in your browser and never uploaded.</p>
      </main>
    );
  }

  // The key makes all view state (filters, marks, columns) start fresh for each file and sheet.
  const storageKey = `${sheet.fileName}|${sheet.sheetName}|${sheet.rows.length}x${sheet.headers.length}`;
  return (
    <LoadedViewer
      key={storageKey}
      format={format}
      sheet={{ ...sheet, canReimport: sheet.canReimport }}
      storageKey={storageKey}
      onReset={sheet.reset}
    />
  );
}
