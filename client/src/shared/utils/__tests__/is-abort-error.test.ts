import { isAbortError } from "../is-abort-error";

describe("isAbortError", () => {
  test.each([
    ["DOMException の AbortError", new DOMException("Aborted", "AbortError"), true],
    ["name が AbortError のオブジェクト", { name: "AbortError" }, true],
    ["通常の Error", new Error("boom"), false],
    ["別の DOMException", new DOMException("Timeout", "TimeoutError"), false],
    ["null", null, false],
    ["undefined", undefined, false],
    ["文字列", "AbortError", false],
  ])("%s は %s", (_label, error, expected) => {
    expect(isAbortError(error)).toBe(expected);
  });
});
