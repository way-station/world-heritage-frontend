import type { StudyRegion } from "../../../../../domain/types.ts";

type Bounds = { north: number; south: number; west: number; east: number };

export const WIDE_AREAS = {
  americas: { north: 73, south: -56, west: -170, east: -30 },
  europeAfrica: { north: 72, south: -36, west: -26, east: 60 },
  asiaEurope: { north: 76, south: -11, west: -12, east: 180 },
  asiaOceania: { north: 76, south: -48, west: 26, east: 180 },
} as const satisfies Record<string, Bounds>;

export type WideAreaName = keyof typeof WIDE_AREAS;

const HANOI_LATITUDE = 21.03;
// Keeps the south of the Arabian Peninsula out of the Oceania side.
const ARABIA_EAST_LONGITUDE = 65;
const AMERICAS_EAST_LONGITUDE = -30;
const EUROPE_EAST_LONGITUDE = 60;
// How much sea or land to keep around a site that lies outside the usual frame.
const MARGIN = 8;

// East of the date line, the Pacific islands and the tip of Siberia have negative longitudes
// although they belong with Oceania and Asia. Continue past 180 for them.
const continueEastward = (latitude: number, longitude: number): number => {
  const isPacificIsland = longitude < -115 && latitude < 15;
  const isEasternSiberia = longitude < -169 && latitude > 50;
  return isPacificIsland || isEasternSiberia ? longitude + 360 : longitude;
};

// The API's region follows the state party, so an overseas territory such as French Polynesia is
// "Europe". The position decides; the region only separates Europe and Africa from western Asia.
const areaOf = (latitude: number, longitude: number, region: StudyRegion): WideAreaName => {
  if (longitude < AMERICAS_EAST_LONGITUDE) return "americas";
  if (region === "Africa") return "europeAfrica";
  if (region === "Europe" && longitude < EUROPE_EAST_LONGITUDE) return "europeAfrica";
  return latitude < HANOI_LATITUDE && longitude > ARABIA_EAST_LONGITUDE
    ? "asiaOceania"
    : "asiaEurope";
};

export const getWideArea = (latitude: number, longitude: number, region: StudyRegion) => {
  const siteLongitude = continueEastward(latitude, longitude);
  const name = areaOf(latitude, siteLongitude, region);
  const { north, south, west, east } = WIDE_AREAS[name];

  return {
    name,
    site: { latitude, longitude: siteLongitude },
    bounds: {
      north: latitude > north ? latitude + MARGIN : north,
      south: latitude < south ? latitude - MARGIN : south,
      west: siteLongitude < west ? siteLongitude - MARGIN : west,
      east: siteLongitude > east ? siteLongitude + MARGIN : east,
    },
  };
};
