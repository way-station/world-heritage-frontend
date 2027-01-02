// Miller projection in degrees: keeps shapes readable from the equator to the far north.
// `world-land.json` is stored in these units.
export const project = (latitude: number, longitude: number): { x: number; y: number } => ({
  x: longitude,
  y: -1.25 * Math.log(Math.tan(Math.PI / 4 + (0.4 * latitude * Math.PI) / 180)) * (180 / Math.PI),
});
