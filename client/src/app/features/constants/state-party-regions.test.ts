import { isCrossContinental } from "./state-party-regions";

describe("isCrossContinental", () => {
  test.each([
    ["ル・コルビュジエの建築作品", ["ARG", "BEL", "CHE", "DEU", "FRA", "IND", "JPN"], true],
    ["シルクロード（アジアの3か国）", ["CHN", "KAZ", "KGZ"], false],
    ["ロシアとモンゴル（ロシアはアジアにも含む）", ["MNG", "RUS"], false],
    ["ロシアとリトアニア", ["LTU", "RUS"], false],
    ["1か国", ["JPN"], false],
    ["国コードなし", [], false],
    ["不明なコードは無視する", ["JPN", "ZZZ"], false],
  ])("%s", (_, codes, expected) => {
    expect(isCrossContinental(codes)).toBe(expected);
  });
});
