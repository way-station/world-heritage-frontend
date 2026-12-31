// (0, 0) means the coordinates are not set; a single 0 is a real position.
export const hasCoordinates = (latitude: number | null, longitude: number | null): boolean =>
  latitude != null && longitude != null && !(latitude === 0 && longitude === 0);
