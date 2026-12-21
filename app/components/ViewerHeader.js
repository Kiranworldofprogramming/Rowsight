import Link from "next/link";

export default function ViewerHeader({
  format,
  total,
  columns,
  fileName,
  sheetNames,
  sheetName,
  onSheetChange,
  onReset,
  sidebarOpen,
  onToggleSidebar,
  extra,
}) {
  const ext = "." + (fileName.split(".").pop() || format.key).toLowerCase();

  return (
    <header className="bar">
      <div className="bar__file">
        <span className="badge" style={{ "--fc": format.color }}>{ext.length > 8 ? format.key : ext}</span>
        <div className="bar__meta">
          <strong title={fileName}>{fileName}</strong>
          <span className="muted">
            {total.toLocaleString()} {total === 1 ? "row" : "rows"} · {columns} {columns === 1 ? "column" : "columns"}
          </span>
        </div>
        {sheetNames.length > 1 ? (
          <select value={sheetName} onChange={(e) => onSheetChange(e.target.value)} aria-label="Sheet">
            {sheetNames.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        ) : null}
      </div>
      <div className="bar__actions">
        {extra}
        {onToggleSidebar && (
          <button
            className="btn btn--ghost"
            onClick={onToggleSidebar}
            aria-expanded={sidebarOpen}
            title="Show or hide the list (S)"
          >
            {sidebarOpen ? "Hide list" : "Show list"}
          </button>
        )}
        <Link href="/" className="btn btn--ghost">Home</Link>
        <button className="btn btn--ghost" onClick={onReset}>Open another file</button>
      </div>
    </header>
  );
}
