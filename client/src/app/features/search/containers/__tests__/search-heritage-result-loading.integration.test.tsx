/** @jest-environment jsdom */

import { act, fireEvent, render, screen } from "@testing-library/react";
import { Link, MemoryRouter, Route, Routes } from "react-router-dom";
import { fetchSearchHeritagesResult } from "../../apis";
import { SearchHeritageResultsContainer } from "../search-heritage-result-container";

jest.mock("@shared/locale/LocaleHooks", () => ({
  __esModule: true,
  useLocale: () => ({ locale: "en", setLocale: jest.fn(), toggleLocale: jest.fn() }),
}));

jest.mock("../../apis", () => ({ fetchSearchHeritagesResult: jest.fn() }));

jest.mock("../../components/SearchResultsPage", () => ({
  __esModule: true,
  default: ({ rangeText }: { rangeText: string }) => <div data-testid="results">{rangeText}</div>,
}));

const RESULT = {
  items: [],
  pagination: { current_page: 1, per_page: 30, total: 7, last_page: 1 },
};

describe("検索条件を変えたときの読み込み表示", () => {
  test("前の検索の取得中に条件を変えても、エラーを表示せず結果を待つ", async () => {
    const resolvers: Array<(value: typeof RESULT) => void> = [];
    (fetchSearchHeritagesResult as jest.Mock).mockImplementation(
      (_params: unknown, { signal }: { signal: AbortSignal }) =>
        new Promise((resolve, reject) => {
          signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
          resolvers.push(resolve);
        }),
    );

    render(
      <MemoryRouter initialEntries={["/heritages/results?region=Asia"]}>
        <Link to="/heritages/results?region=Europe">Europe</Link>
        <Routes>
          <Route path="/heritages/results" element={<SearchHeritageResultsContainer />} />
        </Routes>
      </MemoryRouter>,
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("link", { name: "Europe" }));
    });

    expect(resolvers).toHaveLength(2);
    expect(screen.queryByText("Unexpected response.")).not.toBeInTheDocument();
    expect(screen.queryByTestId("results")).not.toBeInTheDocument();

    await act(async () => resolvers[1](RESULT));
    expect(screen.getByTestId("results")).toHaveTextContent("0 of 7");
  });
});
