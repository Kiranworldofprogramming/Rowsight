// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import { parseInput } from "../app/lib/parsers";

const enc = (s) => new TextEncoder().encode(s);
const parse = (fmt, text, opts) => parseInput(fmt, enc(text), opts);

describe("CSV", () => {
  it("handles BOM, quoted commas, escaped quotes and blank rows", () => {
    const r = parse("csv", '\uFEFFname,city,note\n"Priya, N",Pune,"said ""hi"""\nArjun,Delhi,\n,,\n');
    expect(r.Data.headers).toEqual(["name", "city", "note"]);
    expect(r.Data.rows).toHaveLength(2);
    expect(r.Data.rows[0]).toEqual(["Priya, N", "Pune", 'said "hi"']);
  });

  it("detects semicolons and handles CRLF and multiline cells", () => {
    const r = parse("csv", 'a;b\r\n1;"line1\nline2"\r\n');
    expect(r.Data.headers).toEqual(["a", "b"]);
    expect(r.Data.rows[0]).toEqual(["1", "line1\nline2"]);
  });

  it("names blank headers", () => {
    expect(parse("csv", "a,,c\n1,2,3\n").Data.headers).toEqual(["a", "Column 2", "c"]);
  });

  it("respects a custom separator and header row", () => {
    const r = parse("csv", "junk line\nname|age\nAsha|30\n", { delimiter: "|", headerRow: 2 });
    expect(r.Data.headers).toEqual(["name", "age"]);
    expect(r.Data.rows).toEqual([["Asha", "30"]]);
  });

  it("decodes other encodings", () => {
    const bytes = new Uint8Array([110, 97, 109, 101, 10, 0x63, 0x61, 0x66, 0xe9]); // "name\ncafé" in windows-1252
    const r = parseInput("csv", bytes, { encoding: "windows-1252" });
    expect(r.Data.rows[0][0]).toBe("café");
  });
});

describe("TSV", () => {
  it("ignores quote characters", () => {
    const r = parse("tsv", 'a\tb\n5" pipe\tx\n6\ty\n');
    expect(r.Data.rows).toHaveLength(2);
    expect(r.Data.rows[0][0]).toBe('5" pipe');
  });
});

describe("JSON", () => {
  it("turns each top-level array into a sheet with union headers", () => {
    const r = parse("json", JSON.stringify({ users: [{ id: 1, tags: ["a", "b"] }, { id: 2, extra: true }], orders: [{ n: 1 }] }));
    expect(Object.keys(r)).toEqual(["users", "orders"]);
    expect(r.users.headers).toEqual(["id", "tags", "extra"]);
    expect(r.users.rows[0]).toEqual(["1", '["a","b"]', ""]);
  });

  it("steps into single-key wrappers", () => {
    const r = parse("json", JSON.stringify({ data: { items: [{ x: 1 }, { x: 2 }] } }));
    expect(Object.keys(r)).toEqual(["items"]);
  });

  it("handles keyed records, matrices, primitives and a single object", () => {
    expect(parse("json", '{"a":{"x":1},"b":{"x":2}}').Data.rows).toEqual([["a", "1"], ["b", "2"]]);
    expect(parse("json", "[[1,2],[3,4]]").Data.headers).toEqual(["Column 1", "Column 2"]);
    expect(parse("json", "[1,2,3]").Data.headers).toEqual(["value"]);
    expect(parse("json", '{"name":"x","age":3}').Data.rows).toEqual([["x", "3"]]);
  });

  it("reports invalid JSON", () => {
    expect(() => parse("json", "{oops")).toThrow(/invalid JSON/);
  });
});

describe("JSON Lines", () => {
  it("reads one record per line and skips blank lines", () => {
    const r = parse("jsonl", '{"a":1,"b":"x"}\n\n{"a":2,"c":true}\n');
    expect(r.Data.headers).toEqual(["a", "b", "c"]);
    expect(r.Data.rows).toEqual([["1", "x", ""], ["2", "", "true"]]);
  });

  it("names the bad line", () => {
    expect(() => parse("jsonl", '{"a":1}\n{bad}\n')).toThrow(/line 2/);
  });
});

describe("YAML", () => {
  it("reads a list of mappings", () => {
    const r = parse("yaml", "- name: Asha\n  age: 30\n- name: Ravi\n  age: 41\n");
    expect(r.Data.headers).toEqual(["name", "age"]);
    expect(r.Data.rows).toEqual([["Asha", "30"], ["Ravi", "41"]]);
  });

  it("makes sheets from top-level lists", () => {
    const r = parse("yaml", "people:\n  - name: A\nplaces:\n  - city: B\n");
    expect(Object.keys(r)).toEqual(["people", "places"]);
  });

  it("reports invalid YAML", () => {
    expect(() => parse("yaml", "a: [1, 2\nb: : :")).toThrow(/invalid YAML/);
  });
});

describe("Markdown", () => {
  it("finds tables, alignment rows and escaped pipes", () => {
    const md = "# Title\n\n| Name | Note |\n| :--- | ---: |\n| Asha | a \\| b |\n| Ravi | ok |\n\ntext\n\n| X |\n|---|\n| 1 |\n";
    const r = parse("markdown", md);
    expect(Object.keys(r)).toEqual(["Table 1", "Table 2"]);
    expect(r["Table 1"].headers).toEqual(["Name", "Note"]);
    expect(r["Table 1"].rows).toEqual([["Asha", "a | b"], ["Ravi", "ok"]]);
    expect(r["Table 2"].rows).toEqual([["1"]]);
  });

  it("explains when there is no table", () => {
    expect(() => parse("markdown", "just text")).toThrow(/no tables/);
  });
});

describe("XML", () => {
  it("reads records, attributes and missing fields", () => {
    const r = parse("xml", '<catalog><book id="1"><title>A</title><author>B</author></book><book id="2"><title>C</title></book></catalog>');
    expect(r.catalog.headers).toEqual(["@id", "title", "author"]);
    expect(r.catalog.rows).toEqual([["1", "A", "B"], ["2", "C", ""]]);
  });

  it("steps into wrappers and keeps a single record as one row", () => {
    expect(parse("xml", "<response><items><item><n>1</n></item><item><n>2</n></item></items></response>").items.rows).toEqual([["1"], ["2"]]);
    expect(parse("xml", "<c><book><t>A</t><a>B</a></book></c>").c.rows).toEqual([["A", "B"]]);
  });

  it("reports invalid XML", () => {
    expect(() => parse("xml", "<a><b></a>")).toThrow(/valid XML/);
  });
});

describe("Excel", () => {
  it("reads every sheet, blank headers, blank rows and the header-row option", () => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([["Name", "", "Qty"], ["Pen", "x", 3], [], ["Ink", "y", 5]]), "Stock");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([["Report"], ["City"], ["Pune"]]), "Cities");
    const bytes = new Uint8Array(XLSX.write(wb, { type: "array", bookType: "xlsx" }));
    const r = parseInput("excel", bytes, { headerRow: 1 });
    expect(Object.keys(r)).toEqual(["Stock", "Cities"]);
    expect(r.Stock.headers).toEqual(["Name", "Column 2", "Qty"]);
    expect(r.Stock.rows).toEqual([["Pen", "x", "3"], ["Ink", "y", "5"]]);
    expect(parseInput("excel", bytes, { headerRow: 2 }).Cities.headers).toEqual(["City"]);
  });
});
