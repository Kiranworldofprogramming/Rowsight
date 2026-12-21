import Link from "next/link";
import { FORMATS } from "../lib/formats";

export default function FormatTabs({ current }) {
  return (
    <nav className="tabs" aria-label="File formats">
      {FORMATS.map((f) => (
        <Link
          key={f.key}
          href={`/${f.key}`}
          className={`tab ${f.key === current ? "tab--active" : ""}`}
          aria-current={f.key === current ? "page" : undefined}
          style={{ "--c": f.color }}
        >
          {f.label}
        </Link>
      ))}
    </nav>
  );
}
