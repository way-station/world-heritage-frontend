/** @jest-environment jsdom */

import { getStoredLocale, parseLocale, setStoredLocale } from "../locale-storage";

describe("locale-storage", () => {
  beforeEach(() => localStorage.clear());

  test("保存した値を読み出せる", () => {
    setStoredLocale("ja");
    expect(getStoredLocale()).toBe("ja");
  });

  test("未保存のときは en になる", () => {
    expect(getStoredLocale()).toBe("en");
  });

  test("不正な値が保存されているときは en になる", () => {
    localStorage.setItem("locale", "fr");
    expect(getStoredLocale()).toBe("en");
  });

  test("対応していないロケールは null になる", () => {
    expect(parseLocale("ja")).toBe("ja");
    expect(parseLocale("fr")).toBeNull();
    expect(parseLocale(null)).toBeNull();
  });
});
