/** @jest-environment jsdom */

import { fireEvent, render, screen } from "@testing-library/react";
import { Link, MemoryRouter, useLocation } from "react-router-dom";
import { useLocale } from "../LocaleHooks";
import { LocaleProvider } from "../LocaleProvider";
import { LocaleToggle } from "../LocaleToggle";

function Probe() {
  const { locale } = useLocale();
  const { pathname, search } = useLocation();
  return (
    <>
      <div data-testid="locale">{locale}</div>
      <div data-testid="location">{`${pathname}${search}`}</div>
    </>
  );
}

const renderAt = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <LocaleProvider>
        <LocaleToggle />
        <Link to="/other">other</Link>
        <Probe />
      </LocaleProvider>
    </MemoryRouter>,
  );

const toggle = () => fireEvent.click(screen.getByRole("button", { name: "Toggle locale" }));
const goToOtherPage = () => fireEvent.click(screen.getByRole("link", { name: "other" }));
const locale = () => screen.getByTestId("locale").textContent;

describe("LocaleProvider", () => {
  beforeEach(() => localStorage.clear());

  test("日本語に切り替えた後、lang の無いURLへ遷移しても日本語のまま", () => {
    renderAt("/");
    expect(locale()).toBe("en");

    toggle();
    expect(locale()).toBe("ja");

    goToOtherPage();
    expect(screen.getByTestId("location")).toHaveTextContent("/other");
    expect(locale()).toBe("ja");
  });

  test("開き直しても選択した言語が維持される", () => {
    const { unmount } = renderAt("/");
    toggle();
    unmount();

    renderAt("/");
    expect(locale()).toBe("ja");
  });

  test("保存値より ?lang= を優先する", () => {
    localStorage.setItem("locale", "en");
    renderAt("/?lang=ja");
    expect(locale()).toBe("ja");
  });

  test("?lang=ja で開いた後の遷移でも日本語を維持し、保存値は変えない", () => {
    renderAt("/?lang=ja");
    goToOtherPage();
    expect(locale()).toBe("ja");
    expect(localStorage.getItem("locale")).toBeNull();
  });

  test("?lang=ja で開いた画面を英語に切り替えられ、他のクエリは残る", () => {
    renderAt("/?region=Asia&lang=ja");
    toggle();
    expect(locale()).toBe("en");
    expect(screen.getByTestId("location")).toHaveTextContent("/?region=Asia&lang=en");

    goToOtherPage();
    expect(locale()).toBe("en");
  });

  test("不正な ?lang= は無視して保存値を使う", () => {
    localStorage.setItem("locale", "ja");
    renderAt("/?lang=fr");
    expect(locale()).toBe("ja");
  });

  test("<html lang> を現在のロケールに合わせる", () => {
    renderAt("/");
    expect(document.documentElement.lang).toBe("en");

    toggle();
    expect(document.documentElement.lang).toBe("ja");
  });
});
