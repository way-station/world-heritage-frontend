/** @jest-environment jsdom */

import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { BreadcrumbProvider } from "@features/breadcrumbs/BreadCrumbProvider";
import type { WorldHeritageDetailVm } from "../../../../../../domain/types";
import { HeritageDetailLayout } from "../HeritageDetailLayout";

jest.mock("@shared/locale/LocaleHooks", () => ({
  __esModule: true,
  useLocale: () => ({ locale: "en", setLocale: jest.fn(), toggleLocale: jest.fn() }),
}));

jest.mock("@features/top/components/heritage-detail/DetailHeritageMap.tsx", () => ({
  DetailHeritageMap: () => <div data-testid="detail-map" />,
}));

jest.mock("@features/favorites/containers/favorite-button-container.tsx", () => ({
  FavoriteButtonContainer: () => null,
}));

jest.mock("../heritage-detail.css", () => ({}));

const item: WorldHeritageDetailVm = {
  id: 1,
  officialName: "Official",
  name: "Kyoto",
  heritageNameJp: "京都",
  country: "Japan",
  countryNameJp: "日本",
  region: "Asia",
  stateParty: "Japan",
  category: "Cultural",
  criteria: [],
  yearInscribed: 2000,
  areaHectares: null,
  bufferZoneHectares: null,
  isEndangered: false,
  latitude: null,
  longitude: null,
  shortDescription: "dummy",
  shortDescriptionJp: "ダミー",
  unescoSiteUrl: "https://example.com",
  statePartyCodes: [],
  statePartiesMeta: {},
  primaryStatePartyCode: null,
  thumbnailUrl: null,
  title: "Kyoto",
  subtitle: "Japan · Asia",
  displaySubName: null,
  displayDescription: "dummy",
  areaText: "—",
  bufferText: "—",
  criteriaText: "",
  images: [],
};

function ResultsProbe() {
  return <div data-testid="results-search">{useLocation().search}</div>;
}

const renderWithSearchOpen = () => {
  render(
    <BreadcrumbProvider>
      <MemoryRouter initialEntries={["/heritages/1"]}>
        <Routes>
          <Route path="/heritages/:id" element={<HeritageDetailLayout item={item} />} />
          <Route path="/heritages/results" element={<ResultsProbe />} />
        </Routes>
      </MemoryRouter>
    </BreadcrumbProvider>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Search other sites" }));
};

const submit = () => fireEvent.click(screen.getByRole("button", { name: "Search" }));

describe("HeritageDetailLayout search", () => {
  test("基準を選ばずに送信しても検索結果ページに遷移する", () => {
    renderWithSearchOpen();
    fireEvent.change(screen.getByRole("textbox", { name: "Keyword" }), {
      target: { value: "Kyoto" },
    });
    submit();

    expect(screen.getByTestId("results-search")).toHaveTextContent("?search_query=Kyoto");
  });

  test("空のまま送信しても例外にならず検索結果ページに遷移する", () => {
    renderWithSearchOpen();
    submit();

    expect(screen.getByTestId("results-search")).toBeEmptyDOMElement();
  });

  test("選択した基準が検索条件に含まれる", () => {
    renderWithSearchOpen();
    fireEvent.click(screen.getByRole("button", { name: "ii" }));
    fireEvent.click(screen.getByRole("button", { name: "iv" }));
    submit();

    expect(screen.getByTestId("results-search")).toHaveTextContent("?criteria=ii%2Civ");
  });
});

describe("HeritageDetailLayout tabs", () => {
  const image = {
    id: 1,
    url: "https://example.com/1.jpg",
  } as WorldHeritageDetailVm["images"][number];

  const renderItem = (overrides: Partial<WorldHeritageDetailVm>) =>
    render(
      <BreadcrumbProvider>
        <MemoryRouter initialEntries={["/heritages/1"]}>
          <HeritageDetailLayout item={{ ...item, ...overrides }} />
        </MemoryRouter>
      </BreadcrumbProvider>,
    );

  const tabHrefs = () =>
    within(screen.getByRole("navigation", { name: "Heritage sections" }))
      .getAllByRole("link")
      .map((link) => link.getAttribute("href"));

  test("すべてのタブの移動先が1つずつあり、PC幅で非表示の要素の中に無い", async () => {
    const { container } = renderItem({ latitude: 35, longitude: 135, images: [image] });

    await screen.findByRole("img", { name: "Wider area: Kyoto" });

    expect(tabHrefs()).toEqual(["#content", "#gallery", "#geo-map"]);
    tabHrefs().forEach((href) => {
      const targets = container.querySelectorAll(href!);
      expect(targets).toHaveLength(1);
      expect(targets[0].closest(".lg\\:hidden")).toBeNull();
    });
  });

  test("詳細地図と広域地図を1つずつ表示する", async () => {
    renderItem({ latitude: 35, longitude: 135 });

    expect(screen.getAllByTestId("detail-map")).toHaveLength(1);
    expect(await screen.findAllByRole("img", { name: "Wider area: Kyoto" })).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "Location and size" })).toBeInTheDocument();
  });

  test("複数の大陸にまたがる遺産では、国を示した世界地図を1つだけ表示する", async () => {
    renderItem({
      latitude: 46.47,
      longitude: 6.83,
      statePartyCodes: ["ARG", "BEL", "CHE", "DEU", "FRA", "IND", "JPN"],
    });

    const map = await screen.findByRole("img", { name: "World map: Kyoto" });
    expect(map.querySelectorAll(".fill-zinc-900")).toHaveLength(7);
    ["Argentina", "Belgium", "Switzerland", "Germany", "France", "India", "Japan"].forEach((name) =>
      expect(screen.getAllByRole("listitem").filter((li) => li.textContent === name)).toHaveLength(
        1,
      ),
    );
    expect(screen.queryByTestId("detail-map")).not.toBeInTheDocument();
    expect(screen.queryByRole("img", { name: "Wider area: Kyoto" })).not.toBeInTheDocument();
    expect(tabHrefs()).toContain("#geo-map");
  });

  const factOf = (label: string) => screen.getByText(label).nextElementSibling;

  test("緯度経度・面積・緩衝地帯を、地図の下にだけ表示する", async () => {
    const { container } = renderItem({
      latitude: 34.2944167,
      longitude: -132.3246389,
      areaText: "431.2 ha",
      bufferText: "2,634.3 ha",
    });
    await screen.findByRole("img", { name: "Wider area: Kyoto" });

    expect(factOf("Latitude")).toHaveTextContent("34.2944° N");
    expect(factOf("Longitude")).toHaveTextContent("132.3246° W");
    expect(factOf("Property Area")).toHaveTextContent("431.2 ha");
    expect(factOf("Buffer Zone")).toHaveTextContent("2,634.3 ha");
    expect(container.querySelector("#geo-map")).toContainElement(screen.getByText("Latitude"));
  });

  test("座標が無い遺産でも、面積と緩衝地帯は表示する", () => {
    renderItem({ latitude: null, longitude: null, areaText: "10 ha", bufferText: "20 ha" });

    expect(screen.queryByText("Latitude")).not.toBeInTheDocument();
    expect(factOf("Property Area")).toHaveTextContent("10 ha");
    expect(factOf("Buffer Zone")).toHaveTextContent("20 ha");
  });

  test("座標も画像も無い遺産では、地図とギャラリーのタブを出さない", () => {
    renderItem({ latitude: null, longitude: null, images: [] });

    expect(screen.queryByTestId("detail-map")).not.toBeInTheDocument();

    expect(tabHrefs()).toEqual(["#content"]);
  });
});
