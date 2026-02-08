import { describe, it, expect } from "vitest";
import { extractPartialJSON } from "./parser";

describe("extractPartialJSON", () => {
  it("parses complete JSON", () => {
    const input = '{"key": "value"}';
    expect(extractPartialJSON(input)).toEqual({ key: "value" });
  });

  it("returns null for empty string", () => {
    expect(extractPartialJSON("")).toBeNull();
  });

  it("returns null for random text", () => {
    expect(extractPartialJSON("hello world")).toBeNull();
  });

  it("extracts partial JSON up to last closing brace", () => {
    const input = '{"title": "test", "items": [{"a": 1}]} more partial data';
    const result = extractPartialJSON(input);
    expect(result).toEqual({ title: "test", items: [{ a: 1 }] });
  });

  it("handles nested JSON objects", () => {
    const input = '{"outer": {"inner": "value"}}';
    expect(extractPartialJSON(input)).toEqual({
      outer: { inner: "value" },
    });
  });

  it("returns null for incomplete JSON without closing brace", () => {
    const input = '{"key": "value';
    expect(extractPartialJSON(input)).toBeNull();
  });

  it("handles JSON with arrays", () => {
    const input = '{"items": [1, 2, 3]}';
    expect(extractPartialJSON(input)).toEqual({ items: [1, 2, 3] });
  });
});
