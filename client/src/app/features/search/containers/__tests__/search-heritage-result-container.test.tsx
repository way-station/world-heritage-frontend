/** @jest-environment jsdom */

import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { useHeritageSearchQuery } from "../../hooks/use-search-heritage-query";
import { SearchHeritageResultsContainer } from "../search-heritage-result-container";

jest.mock("@shared/locale/LocaleHooks", () => ({
  __esModule: true,
  useLocale: () => ({ locale: "en", setLocale: jest.fn(), toggleLocale: jest.fn() }),
}));

jest.mock("../../hooks/use-search-heritage-query", () => ({
  useHeritageSearchQuery: jest.fn(),
}));

jest.mock("../../components/SearchResultsPage", () => ({
  __esModule: true,
  default: ({ header }: { header: React.ReactNode }) => <>{header}</>,
}));

const useHeritageSearchQueryMock = useHeritageSearchQuery as jest.MockedFunction<
  typeof useHeritageSearchQuery
>;

function LocationProbe() {
  const { pathname, search } = useLocation();
  return <div data-testid="location">{`${pathname}${search}`}</div>;
}

const renderAt = (search: string) =>
  render(
    <MemoryRouter initialEntries={[`/heritages/results${search}`]}>
      <LocationProbe />
      <Routes>
        <Route path="/heritages/results" element={<SearchHeritageResultsContainer />} />
      </Routes>
    </MemoryRouter>,
  );

const keywordInput = () => screen.getByRole("textbox", { name: "Keyword" });
const submit = () => fireEvent.click(screen.getByRole("button", { name: "Search" }));

describe("SearchHeritageResultsContainer search form", () => {
  beforeEach(() => {
    useHeritageSearchQueryMock.mockReturnValue({
      data: { items: [], pagination: { current_page: 1, per_page: 30, total: 0, last_page: 1 } },
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    });
  });

  test("URL の検索条件をフォームに反映する", () => {
    renderAt("?search_query=Kyoto&year_inscribed_from=1990&is_endangered=true&criteria=ii");

    expect(keywordInput()).toHaveValue("Kyoto");
    expect(screen.getByDisplayValue("1990")).toBeInTheDocument();
    expect(screen.getByRole("checkbox")).toBeChecked();
    expect(screen.getByRole("button", { name: "ii" })).toHaveAttribute("aria-pressed", "true");
  });

  test("一部だけ変更して送信すると残りの条件を維持し、1 ページ目に戻る", () => {
    renderAt("?search_query=Kyoto&region=Asia&year_inscribed_from=1990&current_page=3&criteria=ii");
    fireEvent.change(keywordInput(), { target: { value: " Nara " } });
    submit();

    expect(screen.getByTestId("location")).toHaveTextContent(
      "/heritages/results?search_query=Nara&region=Asia&year_inscribed_from=1990&criteria=ii",
    );
  });

  test("消した条件は検索条件から外れ、lang=ja は引き継ぐ", () => {
    renderAt("?search_query=Kyoto&region=Asia&lang=ja");
    fireEvent.change(keywordInput(), { target: { value: "" } });
    submit();

    expect(screen.getByTestId("location")).toHaveTextContent(
      "/heritages/results?region=Asia&lang=ja",
    );
  });
});
