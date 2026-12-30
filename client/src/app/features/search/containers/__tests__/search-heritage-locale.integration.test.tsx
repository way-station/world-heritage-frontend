/** @jest-environment jsdom */

import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { useLocale } from "@shared/locale/LocaleHooks";
import { LocaleProvider } from "@shared/locale/LocaleProvider";
import { useHeritageSearchQuery } from "../../hooks/use-search-heritage-query";
import { SearchHeritageFormContainer } from "../search-heritage-form-container";
import { SearchHeritageResultsContainer } from "../search-heritage-result-container";

jest.mock("../../hooks/use-search-heritage-query", () => ({
  useHeritageSearchQuery: jest.fn(),
}));

jest.mock("../../components/SearchResultsPage", () => ({
  __esModule: true,
  default: (props: {
    header: React.ReactNode;
    onClickItem: (id: number) => void;
    onPageChange: (page: number) => void;
    onBackToAllSites: () => void;
  }) => (
    <>
      {props.header}
      <button onClick={() => props.onClickItem(1)}>item</button>
      <button onClick={() => props.onPageChange(2)}>page 2</button>
      <button onClick={props.onBackToAllSites}>all sites</button>
    </>
  ),
}));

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
        <Probe />
        <Routes>
          <Route path="/heritages" element={<SearchHeritageFormContainer />} />
          <Route path="/heritages/results" element={<SearchHeritageResultsContainer />} />
          <Route path="*" element={null} />
        </Routes>
      </LocaleProvider>
    </MemoryRouter>,
  );

const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

const expectJapaneseAt = (location: RegExp) => {
  expect(screen.getByTestId("location").textContent).toMatch(location);
  expect(screen.getByTestId("locale")).toHaveTextContent("ja");
};

describe("検索画面からの遷移と言語", () => {
  beforeEach(() => {
    localStorage.clear();
    (useHeritageSearchQuery as jest.Mock).mockReturnValue({
      data: { items: [], pagination: { current_page: 1, per_page: 30, total: 0, last_page: 1 } },
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    });
  });

  test.each([
    ["詳細へ", "item", /^\/heritages\/1$/],
    ["ページ送り", "page 2", /^\/heritages\/results\?.*current_page=2/],
    ["一覧へ", "all sites", /^\/heritages$/],
  ])("検索結果から%s遷移しても日本語のまま", (_label, button, location) => {
    renderAt("/heritages/results?region=Asia&lang=ja");
    click(button);
    expectJapaneseAt(location);
  });

  test("検索フォームから検索しても日本語のまま", () => {
    renderAt("/heritages?lang=ja");
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Kyoto" } });
    fireEvent.submit(screen.getByRole("textbox").closest("form") as HTMLFormElement);
    expectJapaneseAt(/^\/heritages\/results\?search_query=Kyoto$/);
  });
});
