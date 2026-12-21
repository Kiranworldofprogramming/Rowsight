// Generates large fake data files for testing, one per supported format.
// Usage: node scripts/generate-test-data.mjs [rows=10000] [outputFolder=test-data]
import fs from "node:fs";
import path from "node:path";
import * as XLSX from "xlsx";
import { stringify as toYaml } from "yaml";

const ROWS = Number(process.argv[2] ?? 10000);
const OUT = path.resolve(process.argv[3] ?? "test-data");
if (!Number.isInteger(ROWS) || ROWS < 1) throw new Error("rows must be a positive whole number");
fs.mkdirSync(OUT, { recursive: true });

// Seeded random numbers, so every run gives the same data
let seed = 42;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (list) => list[int(0, list.length - 1)];
const some = (list, n) => {
  const pool = [...list];
  return Array.from({ length: n }, () => pool.splice(int(0, pool.length - 1), 1)[0]);
};
const maybe = (chanceEmpty, make) => {
  const value = make();
  return rnd() < chanceEmpty ? null : value;
};
const date = (from, to) => new Date(Date.UTC(int(from, to), int(0, 11), int(1, 28))).toISOString().slice(0, 10);

const FIRST = ["Divya", "Arjun", "Meera", "Rahul", "Sofia", "Liam", "Aiko", "Omar", "Chloé", "José", "Zoë", "Björn", "Nadia", "Wei", "Fatima", "Noah"];
const LAST = ["Menon", "Sharma", "Iyer", "García", "O'Brien", "Tanaka", "Haddad", "Müller", "Smith", "Chen", "Kowalski", "Patel", "Silva", "Nguyen"];
const TEAMS = ["Engineering", "Finance", "Sales", "Marketing", "Support", "Design", "Legal", "HR"];
const TITLES = ["Analyst", "Associate", "Lead", "Manager", "Director", "Senior Specialist"];
const SKILLS = ["Java", "Python", "React", "Figma", "SQL", "Excel", "AWS", "Docker", "Go", "Tableau"];
const PLACES = [["Chennai", "India", 13.08, 80.27], ["Mumbai", "India", 19.08, 72.88], ["Berlin", "Germany", 52.52, 13.4], ["São Paulo", "Brazil", -23.55, -46.63], ["東京", "Japan", 35.68, 139.69], ["Toronto", "Canada", 43.65, -79.38]];
const NOTES = [
  "Prefers email, not phone",
  'Said "call me after 5pm"',
  "Works on A | B testing",
  "Uses <tags> & symbols; 100% remote",
  "नमस्ते 👋 joined through referral",
  "Long note: " + "handled several customer escalations and wrote the follow-up report. ".repeat(4).trim(),
];

const fullName = () => `${pick(FIRST)} ${pick(LAST)}`;
const phone = () => `+1-555-01${String(int(0, 99)).padStart(2, "0")}`;

// 18 columns, 5 of them nested. About 1 in 10 optional values is empty.
function record(i) {
  const name = fullName();
  const [city, country, lat, lng] = pick(PLACES);
  const slug = name.normalize("NFD").replace(/[^a-zA-Z ]/g, "").toLowerCase().replace(/ /g, ".");
  return {
    id: 1001 + i,
    employee_code: `EMP-${String(i + 1).padStart(7, "0")}`,
    name,
    email: `${slug}.${i + 1}@acme.example`,
    phone: maybe(0.1, phone),
    department: pick(TEAMS),
    job_title: pick(TITLES),
    salary: int(300, 2500) * 100,
    rating: maybe(0.1, () => int(10, 50) / 10),
    active: rnd() < 0.85,
    join_date: date(2010, 2025),
    manager: maybe(0.2, fullName),
    profile_url: `https://acme.example/people/${1001 + i}`,
    notes: maybe(0.3, () => pick(NOTES)),
    address: { street: `${int(1, 999)} Main Street`, city, country, geo: { lat, lng } },
    skills: maybe(0.1, () => some(SKILLS, int(1, 5))),
    projects: Array.from({ length: int(0, 3) }, () => ({
      code: `PRJ-${int(100, 999)}`,
      role: pick(["Owner", "Contributor", "Reviewer"]),
      tasks: Array.from({ length: int(1, 2) }, () => ({ title: pick(["Design", "Build", "Test", "Release"]), hours: int(1, 80) })),
    })),
    emergency_contact: maybe(0.15, () => ({ name: fullName(), relation: pick(["Spouse", "Parent", "Sibling"]), phones: [phone(), phone()] })),
  };
}

const records = Array.from({ length: ROWS }, (_, i) => record(i));
const headers = Object.keys(records[0]);

// Table formats have no nesting, so nested values are stored as JSON text
const flat = (v) => (v === null ? "" : typeof v === "object" ? JSON.stringify(v) : v);
const matrix = [headers, ...records.map((r) => headers.map((h) => flat(r[h])))];

const save = (name, data) => {
  const file = path.join(OUT, name);
  fs.writeFileSync(file, data);
  console.log(`${name.padEnd(18)} ${(fs.statSync(file).size / 1024 / 1024).toFixed(1)} MB`);
};
const table = (sep, format) => matrix.map((r) => r.map((v) => format(String(v))).join(sep)).join("\n") + "\n";

save("employees.json", JSON.stringify(records, null, 2));
save("employees.jsonl", records.map((r) => JSON.stringify(r)).join("\n") + "\n");
save("employees.yaml", toYaml(records, { aliasDuplicateObjects: false }));
save("employees.csv", table(",", (s) => (/[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s)));
save("employees.tsv", table("\t", (s) => s));

const mdRow = (r) => `| ${r.map((v) => String(v).replace(/\|/g, "\\|")).join(" | ")} |`;
save("employees.md", ["# Employees", "", mdRow(headers), mdRow(headers.map(() => "---")), ...matrix.slice(1).map(mdRow)].join("\n") + "\n");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const SINGULAR = { skills: "skill", projects: "project", tasks: "task", phones: "phone" };
const xml = (tag, v, pad) => {
  if (v === null) return `${pad}<${tag}/>\n`;
  if (typeof v !== "object") return `${pad}<${tag}>${esc(v)}</${tag}>\n`;
  const inner = Array.isArray(v)
    ? v.map((x) => xml(SINGULAR[tag], x, pad + "  "))
    : Object.entries(v).map(([k, x]) => xml(k, x, pad + "  "));
  return `${pad}<${tag}>\n${inner.join("")}${pad}</${tag}>\n`;
};
save("employees.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<employees>\n${records.map((r) => xml("employee", r, "  ")).join("")}</employees>\n`);

// Workbooks get a second sheet, with one row per project
const book = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet(matrix), "Employees");
XLSX.utils.book_append_sheet(
  book,
  XLSX.utils.json_to_sheet(records.flatMap((r) => r.projects.map((p) => ({ employee_id: r.id, code: p.code, role: p.role, tasks: JSON.stringify(p.tasks) })))),
  "Projects",
);
for (const type of ["xlsx", "ods"]) save(`employees.${type}`, XLSX.write(book, { type: "buffer", bookType: type, compression: true }));
