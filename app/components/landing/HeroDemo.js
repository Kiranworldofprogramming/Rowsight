"use client";

import { useEffect, useState } from "react";

const SAMPLES = [
  {
    file: "employees.xlsx",
    color: "#1f8f5f",
    fields: [["Name", "Priya Nair"], ["Department", "Finance"], ["Start date", "03/14/2022"], ["City", "Pune"]],
  },
  {
    file: "orders.csv",
    color: "#2f7fd6",
    fields: [["Order", "#10482"], ["Customer", "Arjun Rao"], ["Total", "₹ 4,250"], ["Status", "Shipped"]],
  },
  {
    file: "products.json",
    color: "#d48806",
    fields: [["sku", "KB-204"], ["name", "Mechanical keyboard"], ["stock", "128"], ["rating", "4.7"]],
  },
  {
    file: "catalog.xml",
    color: "#e5484d",
    fields: [["title", "Midnight Library"], ["author", "Matt Haig"], ["year", "2020"], ["genre", "Fiction"]],
  },
];

const CHIPS = [
  { text: ".xlsx", color: "#1f8f5f", cls: "l-chip--1" },
  { text: ".json", color: "#d48806", cls: "l-chip--2" },
  { text: ".csv", color: "#2f7fd6", cls: "l-chip--3" },
];

export default function HeroDemo() {
  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % SAMPLES.length), 3200);
    return () => clearInterval(t);
  }, []);

  const s = SAMPLES[i];

  return (
    <div className="demo-wrap" aria-hidden="true">
      {CHIPS.map((c) => (
        <span key={c.text} className={`l-chip ${c.cls}`} style={{ color: c.color }}>
          {c.text}
        </span>
      ))}
      <div className="demo" style={{ "--c": s.color }}>
        <div className="demo__bar">
          <span className="demo__dot" />
          <span className="demo__dot" />
          <span className="demo__dot" />
          <span className="demo__file">{s.file}</span>
        </div>
        <div className="demo__body" key={i}>
          <div className="demo__num">
            <b>{i + 3}</b>
            <span>of 48</span>
          </div>
          {s.fields.map(([k, v], n) => (
            <div className="demo__field" key={k} style={{ "--d": `${n * 90}ms` }}>
              <small>{k}</small>
              <div>{v}</div>
            </div>
          ))}
        </div>
        <div className="demo__nav">
          <span>Previous</span>
          <span className="demo__next">Next</span>
        </div>
        <div className="demo__progress" key={`p${i}`} />
      </div>
    </div>
  );
}
