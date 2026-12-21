import { describe, expect, it } from "vitest";
import { computeOrder, seededShuffle } from "../app/lib/view";

const rows = [
  ["Zeta", "10", "Easy"],
  ["Alpha", "9", "Hard"],
  ["Mid", "", "Easy"],
  ["Beta", "100", "Medium"],
];

describe("computeOrder", () => {
  it("returns every row by default", () => {
    expect(computeOrder({ rows })).toEqual([0, 1, 2, 3]);
  });

  it("filters by column and operator", () => {
    expect(computeOrder({ rows, filters: [{ col: 2, op: "equals", value: "easy" }] })).toEqual([0, 2]);
    expect(computeOrder({ rows, filters: [{ col: 0, op: "contains", value: "ta" }] })).toEqual([0, 3]);
    expect(computeOrder({ rows, filters: [{ col: 1, op: "empty" }] })).toEqual([2]);
    expect(computeOrder({ rows, filters: [{ col: 1, op: "filled" }] })).toEqual([0, 1, 3]);
    expect(computeOrder({ rows, filters: [{ col: 2, op: "not", value: "Easy" }] })).toEqual([1, 3]);
  });

  it("ignores filters that have no value yet", () => {
    expect(computeOrder({ rows, filters: [{ col: 0, op: "contains", value: "" }] })).toEqual([0, 1, 2, 3]);
  });

  it("searches every column", () => {
    expect(computeOrder({ rows, query: "hard" })).toEqual([1]);
    expect(computeOrder({ rows, query: "10" })).toEqual([0, 3]);
  });

  it("sorts numerically and keeps empty values last", () => {
    expect(computeOrder({ rows, sort: { col: 1, dir: "asc" } })).toEqual([1, 0, 3, 2]);
    expect(computeOrder({ rows, sort: { col: 1, dir: "desc" } })).toEqual([3, 0, 1, 2]);
    expect(computeOrder({ rows, sort: { col: 0, dir: "asc" } })).toEqual([1, 3, 2, 0]);
  });

  it("filters by review status", () => {
    const marks = { r: { 0: 1, 3: 1 }, s: { 1: 1 }, n: {} };
    expect(computeOrder({ rows, status: "reviewed", marks })).toEqual([0, 3]);
    expect(computeOrder({ rows, status: "unreviewed", marks })).toEqual([1, 2]);
    expect(computeOrder({ rows, status: "starred", marks })).toEqual([1]);
    expect(computeOrder({ rows, status: "noted", marks })).toEqual([]);
  });

  it("combines filters, search and sort", () => {
    const out = computeOrder({ rows, filters: [{ col: 2, op: "equals", value: "Easy" }], sort: { col: 0, dir: "asc" } });
    expect(out).toEqual([2, 0]);
  });

  it("shuffles the same way for the same seed and keeps all rows", () => {
    const a = computeOrder({ rows, shuffleSeed: 42 });
    expect(a).toEqual(computeOrder({ rows, shuffleSeed: 42 }));
    expect([...a].sort()).toEqual([0, 1, 2, 3]);
    expect(seededShuffle(50, 1)).not.toEqual(seededShuffle(50, 2));
  });
});
