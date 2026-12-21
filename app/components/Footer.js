import Link from "next/link";
import { FORMATS } from "../lib/formats";

export default function Footer() {
  return (
    <footer className="site-foot">
      <span>
        <Link href="/" className="site-foot__brand">RowByRow</Link> · Your files never leave your browser.
      </span>
      <nav className="site-foot__links" aria-label="Footer">
        <Link href="/">Home</Link>
        {FORMATS.map((f) => (
          <Link key={f.key} href={`/${f.key}`}>{f.label}</Link>
        ))}
      </nav>
    </footer>
  );
}
