import Link from "next/link";
import "./landing.css";
import { FORMATS } from "./lib/formats";
import HeroDemo from "./components/landing/HeroDemo";
import Reveal from "./components/landing/Reveal";
import SpotlightCard from "./components/landing/SpotlightCard";

export const metadata = {
  title: "RowByRow: read any data file one row at a time",
  description: "Open Excel, CSV, TSV, JSON, JSON Lines, YAML, Markdown and XML files and read them one row at a time, right in your browser.",
};

const STEPS = [
  { title: "Choose a format", text: "Pick the kind of file you have from the cards above." },
  { title: "Drop in your file", text: "Drag it in or browse for it. It's read in your browser and never uploaded." },
  { title: "Read row by row", text: "Flip with the buttons or arrow keys, or jump straight to a row from the sidebar." },
];

const EXTS = FORMATS.flatMap((f) => f.extensions.map((ext) => ({ ext, color: f.color })));

export default function Landing() {
  return (
    <div className="land">
      <noscript>
        <style>{`.reveal{opacity:1!important;transform:none!important}`}</style>
      </noscript>

      <div className="l-bg" aria-hidden="true">
        <div className="l-grid" />
        <div className="l-blob l-blob--1" />
        <div className="l-blob l-blob--2" />
        <div className="l-blob l-blob--3" />
      </div>

      <header className="l-nav">
        <a href="#top" className="l-brand">
          <svg className="l-logo" viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="9" fill="var(--accent)" />
            <rect x="7" y="8" width="18" height="4" rx="2" fill="#fff" opacity=".45" />
            <rect x="7" y="20" width="18" height="4" rx="2" fill="#fff" opacity=".45" />
            <rect className="l-logo__hl" x="7" y="14" width="18" height="4" rx="2" fill="#fff" />
          </svg>
          RowByRow
        </a>
        <nav className="l-links" aria-label="Page sections">
          <a href="#formats">Formats</a>
          <a href="#how">How it works</a>
          <Link href="/excel" className="l-btn l-btn--small">Open a file</Link>
        </nav>
      </header>

      <main id="top">
        <section className="l-hero">
          <div>
            <span className="l-pill l-rise" style={{ "--d": "0ms" }}>
              <span className="l-pulse" /> Runs 100% in your browser
            </span>
            <h1 className="l-h1 l-rise" style={{ "--d": "100ms" }}>
              Open any data file.<br />
              <span className="l-grad">Read it one row at a time.</span>
            </h1>
            <p className="l-sub l-rise" style={{ "--d": "220ms" }}>
              Turn spreadsheets, exports and API responses into clean, readable cards. Jump to any row by its value,
              with nothing to upload and nothing to install.
            </p>
            <div className="l-cta-row l-rise" style={{ "--d": "340ms" }}>
              <a href="#formats" className="l-btn l-btn--primary">Pick a format</a>
              <a href="#how" className="l-btn">See how it works</a>
            </div>
          </div>
          <div className="l-rise" style={{ "--d": "300ms" }}>
            <HeroDemo />
          </div>
        </section>

        <div className="l-marquee" aria-hidden="true">
          <div className="l-track">
            {[0, 1, 2, 3].map((g) => (
              <div className="l-group" key={g}>
                {EXTS.map((e) => (
                  <span className="l-ext" key={e.ext} style={{ color: e.color }}>{e.ext}</span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <section className="l-section" id="formats">
          <Reveal>
            <h2 className="l-h2">Choose your file format</h2>
            <p className="l-lead">Each format has its own page, tuned for how that kind of file is structured.</p>
          </Reveal>
          <div className="l-cards">
            {FORMATS.map((f, n) => (
              <Reveal key={f.key} className="l-cell" delay={n * 90}>
                <SpotlightCard href={`/${f.key}`} color={f.color}>
                  <span className="fcard__ext">{f.extensions[0]}</span>
                  <h3>{f.label} files</h3>
                  <p>{f.description}</p>
                  <span className="fcard__go">
                    Open {f.label} viewer <span className="fcard__arrow" aria-hidden="true">→</span>
                  </span>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="l-section" id="how">
          <Reveal>
            <h2 className="l-h2">Three steps, no setup</h2>
          </Reveal>
          <div className="l-steps">
            {STEPS.map((s, n) => (
              <Reveal key={s.title} delay={n * 120}>
                <div className="l-step">
                  <span className="l-step__n" style={{ animationDelay: `${n * 500}ms` }}>{n + 1}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <div className="l-cta-wrap">
          <Reveal>
            <section className="l-cta">
              <h2>Ready to open a file?</h2>
              <p>Pick the format you have and start reading.</p>
              <div className="l-cta__chips">
                {FORMATS.map((f) => (
                  <Link key={f.key} href={`/${f.key}`}>{f.label}</Link>
                ))}
              </div>
            </section>
          </Reveal>
        </div>
      </main>

    </div>
  );
}
