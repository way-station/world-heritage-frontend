/** @jest-environment jsdom */

import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { LocaleProvider } from "@shared/locale/LocaleProvider.tsx";
import { TopPagePagination } from "../TopPagePagination";

const renderPagination = (lang: "en" | "ja") =>
  render(
    <MemoryRouter initialEntries={[`/heritages?lang=${lang}`]}>
      <LocaleProvider>
        <TopPagePagination
          currentPage={2}
          perPage={30}
          lastPage={3}
          onChangePage={() => {}}
          onChangePerPage={() => {}}
          perPageOptions={[30, 50]}
        />
      </LocaleProvider>
    </MemoryRouter>,
  );

describe("TopPagePagination texts", () => {
  test("shows Japanese texts and labels in Japanese", () => {
    renderPagination("ja");

    const nav = screen.getByRole("navigation", { name: "ページネーション" });
    expect(screen.getByRole("button", { name: "前のページ" })).toHaveTextContent("前へ");
    expect(screen.getByRole("button", { name: "次のページ" })).toHaveTextContent("次へ");
    expect(screen.getByRole("button", { name: "ページ 2" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "表示件数" })).toBeInTheDocument();
    expect(nav).toHaveTextContent("ページ 2 / 3");
    expect(nav).toHaveTextContent("表示件数 30");
    expect(nav).not.toHaveTextContent(/[A-Za-z]/);
  });

  test("keeps the English texts and labels in English", () => {
    renderPagination("en");

    const nav = screen.getByRole("navigation", { name: "Pagination" });
    expect(screen.getByRole("button", { name: "Previous page" })).toHaveTextContent("Previous");
    expect(screen.getByRole("button", { name: "Next page" })).toHaveTextContent("Next");
    expect(screen.getByRole("button", { name: "Page 2" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Per page" })).toBeInTheDocument();
    expect(nav).toHaveTextContent("Page 2 / 3");
    expect(nav).toHaveTextContent("per 30");
  });
});
