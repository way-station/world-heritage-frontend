/** @jest-environment jsdom */

import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { LocaleProvider } from "@shared/locale/LocaleProvider.tsx";
import { Map } from "../Map";
import { DetailHeritageMap } from "../heritage-detail/DetailHeritageMap";

jest.mock("leaflet/dist/leaflet.css", () => ({}), { virtual: true });
jest.mock("leaflet", () => ({ divIcon: () => ({}) }));
jest.mock("react-leaflet", () => {
  const PassThrough = ({ children }: { children?: ReactNode }) => <div>{children}</div>;
  const handler = { disable: () => {} };
  const map = {
    dragging: handler,
    touchZoom: handler,
    doubleClickZoom: handler,
    scrollWheelZoom: handler,
    boxZoom: handler,
    keyboard: handler,
  };
  return {
    MapContainer: PassThrough,
    CircleMarker: PassThrough,
    Tooltip: PassThrough,
    TileLayer: () => null,
    Marker: () => null,
    useMap: () => map,
  };
});
jest.mock("../../../map/hooks/region-count", () => ({
  useRegionCount: () => ({ data: [{ region: "Asia", count: 12 }], isLoading: false }),
}));

const renderMaps = (lang: "en" | "ja") =>
  render(
    <MemoryRouter initialEntries={[`/heritages?lang=${lang}`]}>
      <LocaleProvider>
        <Map />
        <DetailHeritageMap latitude={35} longitude={135} />
      </LocaleProvider>
    </MemoryRouter>,
  );

describe("map texts", () => {
  test("shows the region name and the map heading in Japanese", () => {
    renderMaps("ja");

    expect(screen.getByText("アジア: 12")).toBeInTheDocument();
    expect(screen.getByText("所在地")).toBeInTheDocument();
  });

  test("shows the region name and the map heading in English", () => {
    renderMaps("en");

    expect(screen.getByText("Asia: 12")).toBeInTheDocument();
    expect(screen.getByText("Location")).toBeInTheDocument();
  });
});
