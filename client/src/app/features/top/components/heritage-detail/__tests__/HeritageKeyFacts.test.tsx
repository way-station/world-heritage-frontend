/** @jest-environment jsdom */

import { render, screen } from "@testing-library/react";
import type { WorldHeritageDetailVm } from "../../../../../../domain/types";
import { HeritageKeyFacts } from "../HeritageKeyFacts";

jest.mock("@shared/locale/LocaleHooks", () => ({
  __esModule: true,
  useLocale: () => ({ locale: "ja", setLocale: jest.fn(), toggleLocale: jest.fn() }),
}));

const item = {
  yearInscribed: 1996,
  criteria: ["i", "ii", "iv"],
  category: "Cultural",
  country: "日本",
  region: "Asia",
  isEndangered: false,
} as unknown as WorldHeritageDetailVm;

const factOf = (label: string) => screen.getByText(label).nextElementSibling;

describe("HeritageKeyFacts", () => {
  test("登録年・登録基準・分類・保有国と地域を表示する", () => {
    render(<HeritageKeyFacts item={item} />);

    expect(factOf("登録年")).toHaveTextContent("1996");
    expect(factOf("登録基準")).toHaveTextContent("i, ii, iv");
    expect(factOf("分類")).toHaveTextContent("文化遺産");
    expect(factOf("保有国")).toHaveTextContent("日本アジア");
    expect(screen.queryByText("危機遺産")).not.toBeInTheDocument();
  });

  test("危機遺産であることを表示する", () => {
    render(<HeritageKeyFacts item={{ ...item, isEndangered: true }} />);

    expect(factOf("危機遺産")).toHaveTextContent("はい");
  });

  test("登録基準と保有国が無くても表示が崩れない", () => {
    render(<HeritageKeyFacts item={{ ...item, criteria: [], country: "" }} />);

    expect(factOf("登録基準")).toHaveTextContent("—");
    expect(factOf("保有国")).toHaveTextContent("—");
  });
});
