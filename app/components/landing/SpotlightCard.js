"use client";

import Link from "next/link";

export default function SpotlightCard({ href, color, children }) {
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <Link href={href} className="fcard" style={{ "--c": color }} onPointerMove={onMove}>
      {children}
    </Link>
  );
}
