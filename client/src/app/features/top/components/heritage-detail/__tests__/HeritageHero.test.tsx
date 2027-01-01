/** @jest-environment jsdom */

import { render, screen } from "@testing-library/react";
import type { WorldHeritageDetailVm } from "../../../../../../domain/types";
import { HeritageHero } from "../HeritageHero";

jest.mock("@shared/locale/LocaleHooks", () => ({
  __esModule: true,
  useLocale: () => ({ locale: "ja", setLocale: jest.fn(), toggleLocale: jest.fn() }),
}));
jest.mock("@features/favorites/containers/favorite-button-container.tsx", () => ({
  FavoriteButtonContainer: () => null,
}));

const item = {
  id: 776,
  title: "厳島神社",
  displaySubName: "Itsukushima Shinto Shrine",
  criteria: ["i"],
  region: "Asia",
  unescoSiteUrl: null,
  images: [],
} as unknown as WorldHeritageDetailVm;

describe("HeritageHero", () => {
  test("見出しは遺産名だけで、英名は英語として下に表示する", () => {
    render(<HeritageHero item={item} />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^厳島神社$/);
    expect(screen.getByText("Itsukushima Shinto Shrine")).toHaveAttribute("lang", "en");
  });

  test("画像が無い遺産では、表示言語のメッセージを出す", () => {
    render(<HeritageHero item={item} />);

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText("画像なし")).toBeInTheDocument();
  });
});
