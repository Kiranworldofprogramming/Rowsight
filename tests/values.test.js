import { describe, expect, it } from "vitest";
import { classify, formatDate, formatNumber, splitHighlight } from "../app/lib/values";

describe("classify", () => {
  it("spots links, images and emails", () => {
    expect(classify("https://example.com/a")).toMatchObject({ type: "url" });
    expect(classify("https://example.com/pic.PNG?x=1")).toMatchObject({ type: "image" });
    expect(classify("asha@acme.example")).toMatchObject({ type: "email", url: "mailto:asha@acme.example" });
  });

  it("shows multi-line code in a code block and plain multi-line text as text", () => {
    const code = "public int add(int a, int b) {\n    return a + b;\n}";
    expect(classify(code)).toMatchObject({ type: "code", lang: "code" });
    expect(classify("First line\nSecond line")).toMatchObject({ type: "multiline" });
  });

  it("pretty-prints long JSON but leaves short values alone", () => {
    expect(classify('{"a":1,"b":[1,2,3],"c":"a fairly long string value here to pass the limit"}')).toMatchObject({ type: "code", lang: "json" });
    expect(classify('["Java","SQL"]')).toMatchObject({ type: "text" });
  });

  it("formats big numbers and dates, but not IDs, years or small numbers", () => {
    expect(classify("450000")).toMatchObject({ type: "number" });
    expect(classify("2022").type).toBe("text");
    expect(classify("007123456").type).toBe("text");
    expect(classify("42").type).toBe("text");
    expect(classify("2022-03-14")).toMatchObject({ type: "date" });
    expect(classify("2022-13-45").type).toBe("text");
    expect(classify("").type).toBe("empty");
  });
});

describe("formatters", () => {
  it("returns null when something is not a number or a date", () => {
    expect(formatNumber("abc")).toBeNull();
    expect(formatNumber("12345.5")).not.toBeNull();
    expect(formatDate("14/03/2022")).toBeNull();
  });
});

describe("splitHighlight", () => {
  it("splits around every match, ignoring case", () => {
    expect(splitHighlight("Binary tree and BINARY search", "binary")).toEqual([
      { text: "Binary", hit: true },
      { text: " tree and ", hit: false },
      { text: "BINARY", hit: true },
      { text: " search", hit: false },
    ]);
    expect(splitHighlight("abc", "")).toEqual([{ text: "abc", hit: false }]);
    expect(splitHighlight("abc", "z")).toEqual([{ text: "abc", hit: false }]);
  });
});
