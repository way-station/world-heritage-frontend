/** @jest-environment jsdom */

import { act, fireEvent, render, screen } from "@testing-library/react";
import { Link, MemoryRouter, Route, Routes } from "react-router-dom";
import { LocaleProvider } from "@shared/locale/LocaleProvider";
import { fetchSearchHeritagesResult } from "../../apis";
import { SearchHeritageResultsContainer } from "../search-heritage-result-container";

jest.mock("../../apis", () => ({ fetchSearchHeritagesResult: jest.fn() }));

jest.mock("@features/top/cards/HeritageCard", () => ({
  HeritageCard: ({ item }: { item: { name: string } }) => <div>{item.name}</div>,
}));

jest.mock("@shared/components/BreadcrumbList.tsx", () => ({ BreadcrumbList: () => null }));

const resultOf = (name: string, page: number, lastPage = 5) => ({
  items: [{ id: page, name, criteria: [], state_party_codes: [], state_parties_meta: {} }],
  pagination: { current_page: page, per_page: 30, total: lastPage * 30, last_page: lastPage },
});

type Resolver = (value: ReturnType<typeof resultOf>) => void;

const renderResults = async () => {
  const resolvers: Resolver[] = [];
  (fetchSearchHeritagesResult as jest.Mock).mockImplementation(
    () => new Promise((resolve) => resolvers.push(resolve)),
  );
  render(
    <MemoryRouter initialEntries={["/heritages/results?region=Asia"]}>
      <LocaleProvider>
        <Link to="/heritages/results?region=Europe">Europe</Link>
        <Routes>
          <Route path="/heritages/results" element={<SearchHeritageResultsContainer />} />
        </Routes>
      </LocaleProvider>
    </MemoryRouter>,
  );
  return resolvers;
};

const pagination = () => screen.queryByRole("navigation", { name: "Pagination" });
const page = (n: number) => screen.getByRole("button", { name: `Page ${n}` });
const nextPage = () => screen.getByRole("button", { name: "Next page" });
const spinner = () => screen.queryByRole("status", { name: "Loading" });

describe("検索結果の読み込み中のページネーション", () => {
  test("ページ送り中も表示したまま押せない状態にし、移動先のページを示す", async () => {
    const resolvers = await renderResults();
    await act(async () => resolvers[0](resultOf("Kyoto", 1)));
    const shown = pagination();
    expect(nextPage()).toBeEnabled();

    await act(async () => void fireEvent.click(nextPage()));

    expect(pagination()).toBe(shown);
    expect(page(2)).toHaveAttribute("aria-current", "page");
    for (const button of [page(1), page(3), nextPage()]) expect(button).toBeDisabled();
    expect(spinner()).toBeInTheDocument();
    expect(screen.queryByText("Kyoto")).not.toBeInTheDocument();

    await act(async () => resolvers[1](resultOf("Nara", 2)));

    expect(pagination()).toBe(shown);
    expect(nextPage()).toBeEnabled();
    expect(spinner()).not.toBeInTheDocument();
    expect(screen.getByText("Nara")).toBeInTheDocument();
  });

  test("検索条件を変えたときも表示したままにし、入力欄を作り直さない", async () => {
    const resolvers = await renderResults();
    await act(async () => resolvers[0](resultOf("Kyoto", 1)));
    const shown = pagination();
    const keyword = screen.getByRole("textbox", { name: "Keyword" });

    await act(async () => void fireEvent.click(screen.getByRole("link", { name: "Europe" })));

    expect(pagination()).toBe(shown);
    expect(nextPage()).toBeDisabled();
    expect(screen.getByRole("textbox", { name: "Keyword" })).toBe(keyword);

    await act(async () => resolvers[1](resultOf("Rome", 1, 1)));
    expect(pagination()).not.toBeInTheDocument();
  });

  test("最初の読み込みでは、前の結果が無いのでスピナーだけを表示する", async () => {
    await renderResults();
    expect(spinner()).toBeInTheDocument();
    expect(pagination()).not.toBeInTheDocument();
  });
});
