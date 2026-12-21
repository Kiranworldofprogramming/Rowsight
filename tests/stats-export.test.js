import { describe, expect, it } from "vitest";
import { columnStats } from "../app/lib/stats";
import { buildTable, toCsv, toJson, uniqueKeys } from "../app/lib/exporters";

describe("columnStats", () => {
  it("summarises numbers", () => {
    const s = columnStats(["1", "2", "3", "10", ""]);
    expect(s).toMatchObject({ numeric: true, filled: 4, empty: 1, unique: 4, min: 1, max: 10, median: 2.5, mean: 4 });
  });

  it("counts the most common text values", () => {
    const s = columnStats(["Easy", "Hard", "Easy", "Medium", "Easy", "Hard"]);
    expect(s.numeric).toBe(false);
    expect(s.top.slice(0, 2)).toEqual([{ value: "Easy", count: 3 }, { value: "Hard", count: 2 }]);
  });
});

describe("export", () => {
  const headers = ["name", "note", "name"];
  const rows = [["A", 'say "hi", ok', "x"], ["B", "line1\nline2", "y"], ["C", "", "z"]];

  it("picks rows by scope and columns by visibility", () => {
    const t = buildTable({ headers, rows, order: [2, 0], visible: [0, 1], scope: "view", onlyVisible: true });
    expect(t.headers).toEqual(["name", "note"]);
    expect(t.rows).toEqual([["C", ""], ["A", 'say "hi", ok']]);
    expect(buildTable({ headers, rows, order: [2], visible: [0], scope: "all" }).rows).toHaveLength(3);
  });

  it("quotes CSV cells and adds a BOM", () => {
    const csv = toCsv({ headers: ["a", "b"], rows: [['x,"y"', "l1\nl2"]] });
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain('"x,""y"""');
    expect(csv).toContain('"l1\nl2"');
  });

  it("gives duplicate headers unique JSON keys", () => {
    expect(uniqueKeys(["a", "a", "b", "a"])).toEqual(["a", "a_2", "b", "a_3"]);
    expect(JSON.parse(toJson({ headers: ["a", "a"], rows: [["1", "2"]] }))).toEqual([{ a: "1", a_2: "2" }]);
  });
});
