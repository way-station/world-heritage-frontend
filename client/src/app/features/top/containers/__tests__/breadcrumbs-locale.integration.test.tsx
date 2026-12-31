/** @jest-environment jsdom */

import { render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { BreadcrumbProvider } from "@features/breadcrumbs/BreadCrumbProvider";
import { BreadcrumbList } from "@shared/components/BreadcrumbList";
import { LocaleProvider } from "@shared/locale/LocaleProvider.tsx";
import { WorldHeritageDetailContainer } from "../world-heritage-detail-container";
import { fetchWorldHeritageDetail } from "../../apis";

jest.mock("../../apis", () => ({ fetchWorldHeritageDetail: jest.fn() }));

jest.mock("@features/top/components/heritage-detail/HeritageDetailLayout", () => ({
  HeritageDetailLayout: () => null,
}));

const fetchMock = fetchWorldHeritageDetail as jest.MockedFunction<() => Promise<unknown>>;

const kyoto = {
  id: 1,
  official_name: "Historic Monuments of Ancient Kyoto",
  name: "Kyoto",
  heritage_name_jp: "古都京都の文化財",
  criteria: [],
  state_party_codes: [],
  state_parties_meta: {},
  images: [],
};

const renderAt = (entry: string) =>
  render(
    <MemoryRouter initialEntries={[entry]}>
      <LocaleProvider>
        <BreadcrumbProvider>
          <BreadcrumbList />
          <Routes>
            <Route path="/heritages/results" element={null} />
            <Route path="/heritages/:id" element={<WorldHeritageDetailContainer />} />
          </Routes>
        </BreadcrumbProvider>
      </LocaleProvider>
    </MemoryRouter>,
  );

const breadcrumb = () => within(screen.getByLabelText("breadcrumb"));

describe("Breadcrumb locale", () => {
  test("shows the Japanese labels and site name in Japanese", async () => {
    fetchMock.mockResolvedValue(kyoto);
    renderAt("/heritages/1?lang=ja");

    expect(await breadcrumb().findByText("古都京都の文化財")).toBeInTheDocument();
    expect(breadcrumb().getByRole("link", { name: "世界遺産一覧" })).toBeInTheDocument();
  });

  test("falls back to an English name when there is no Japanese name", async () => {
    fetchMock.mockResolvedValue({ ...kyoto, heritage_name_jp: "" });
    renderAt("/heritages/1?lang=ja");

    expect(
      await breadcrumb().findByText("Historic Monuments of Ancient Kyoto"),
    ).toBeInTheDocument();
  });

  test("shows the English labels and site name in English", async () => {
    fetchMock.mockResolvedValue(kyoto);
    renderAt("/heritages/1?lang=en");

    expect(await breadcrumb().findByText("Kyoto")).toBeInTheDocument();
    expect(breadcrumb().getByRole("link", { name: "World Heritages" })).toBeInTheDocument();
  });

  test("translates the search results label", () => {
    renderAt("/heritages/results?lang=ja");

    expect(breadcrumb().getByText("検索結果")).toBeInTheDocument();
  });
});
