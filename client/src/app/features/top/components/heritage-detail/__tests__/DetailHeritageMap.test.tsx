/** @jest-environment jsdom */

import { render, screen } from "@testing-library/react";
import { DetailHeritageMap } from "../DetailHeritageMap";

jest.mock("@shared/locale/LocaleHooks", () => ({
  __esModule: true,
  useLocale: () => ({ locale: "en", setLocale: jest.fn(), toggleLocale: jest.fn() }),
}));
jest.mock("leaflet/dist/leaflet.css", () => ({}), { virtual: true });
jest.mock("leaflet", () => ({ divIcon: () => ({}) }));
jest.mock("react-leaflet", () => ({
  MapContainer: ({ center }: { center: [number, number] }) => (
    <div data-testid="map">{center.join(",")}</div>
  ),
  TileLayer: () => null,
  Marker: () => null,
}));

describe("DetailHeritageMap", () => {
  test.each([
    ["on the equator", 0, 32.5],
    ["on the prime meridian", 51.4, 0],
    ["elsewhere", 35, 135],
  ])("shows the map for a site %s", (_, latitude, longitude) => {
    render(<DetailHeritageMap latitude={latitude} longitude={longitude} />);

    expect(screen.getByTestId("map")).toHaveTextContent(`${latitude},${longitude}`);
  });

  test.each([
    ["(0, 0), the placeholder for unset coordinates", 0, 0],
    ["a missing latitude", null, 135],
    ["a missing longitude", 35, null],
  ])("shows nothing for %s", (_, latitude, longitude) => {
    const { container } = render(<DetailHeritageMap latitude={latitude} longitude={longitude} />);

    expect(container).toBeEmptyDOMElement();
  });
});
