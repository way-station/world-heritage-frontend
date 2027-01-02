import type { StudyRegion } from "../../../../../../domain/types";
import { getWideArea, type WideAreaName } from "../wide-area";

describe("getWideArea", () => {
  test.each<[string, number, number, StudyRegion, WideAreaName]>([
    ["マチュ・ピチュ", -13.12, -72.58, "South America", "americas"],
    ["イースター島", -27.14, -109.43, "South America", "americas"],
    ["ハワイ火山国立公園", 19.4, -155.12, "North America", "americas"],
    ["カイロ", 30.05, 31.26, "Africa", "europeAfrica"],
    ["ローマ", 41.89, 12.49, "Europe", "europeAfrica"],
    ["アンコール", 13.43, 103.83, "Asia", "asiaOceania"],
    ["ハロン湾（ハノイより南）", 20.83, 107.1, "Asia", "asiaOceania"],
    ["タンロン遺跡（ハノイ）", 21.0375, 105.84, "Asia", "asiaEurope"],
    ["サナア旧市街（アラビア半島の南部）", 15.36, 44.21, "Asia", "asiaEurope"],
    ["厳島神社", 34.29, 132.32, "Asia", "asiaEurope"],
    ["シドニー", -33.86, 151.21, "Oceania", "asiaOceania"],
  ])("%s", (_, latitude, longitude, region, expected) => {
    expect(getWideArea(latitude, longitude, region).name).toBe(expected);
  });

  test.each<[string, number, number, WideAreaName]>([
    ["グリーンランド", 69.13, -49.5, "americas"],
    ["バイカル湖", 53.17, 107.66, "asiaEurope"],
    ["ウランゲリ島", 71.19, -179.72, "asiaEurope"],
    ["ニューカレドニア", -20.41, 164.57, "asiaOceania"],
    ["タプタプアテア", -16.84, -151.37, "asiaOceania"],
  ])("地域が「ヨーロッパ」でも、%s は実際の場所で決める", (_, lat, lng, expected) => {
    expect(getWideArea(lat, lng, "Europe").name).toBe(expected);
  });

  test("いつもの範囲の外にある遺産も、地図の中に入る", () => {
    const { site, bounds } = getWideArea(-16.84, -151.37, "Europe");

    expect(site.longitude).toBeCloseTo(208.63);
    expect(bounds.east).toBeGreaterThan(site.longitude);
  });
});
