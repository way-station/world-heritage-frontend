/** @jest-environment jsdom */

import { act, fireEvent, render, screen } from "@testing-library/react";
import { Link, MemoryRouter, Route, Routes } from "react-router-dom";
import type { ApiWorldHeritageDto } from "../../../../../domain/types";
import { getFavorites, removeFavorite } from "../../apis";
import { FavoritesLookupProvider } from "../../FavoritesLookupProvider";
import { FavoriteButtonContainer } from "../favorite-button-container";
import { FavoriteRemoveButtonContainer } from "../favorite-remove-button-container";

jest.mock("@shared/auth/AuthHooks.ts", () => {
  const auth = { user: { id: 1 } };
  return { useAuth: () => auth };
});

// Provider とフックはモックせず、API 層だけを差し替える。
jest.mock("../../apis", () => ({
  getFavorites: jest.fn(),
  removeFavorite: jest.fn(),
}));

const getFavoritesMock = getFavorites as jest.MockedFunction<typeof getFavorites>;
const removeFavoriteMock = removeFavorite as jest.MockedFunction<typeof removeFavorite>;

const favorite = { id: 42 } as unknown as ApiWorldHeritageDto;

const renderApp = async () => {
  render(
    <FavoritesLookupProvider>
      <MemoryRouter initialEntries={["/list"]}>
        <Link to="/detail">open detail</Link>
        <Routes>
          <Route path="/list" element={<FavoriteRemoveButtonContainer heritageId={42} />} />
          <Route path="/detail" element={<FavoriteButtonContainer heritageId={42} />} />
        </Routes>
      </MemoryRouter>
    </FavoritesLookupProvider>,
  );
  await act(async () => {});
};

const clickButton = async (name: string) => {
  fireEvent.click(screen.getByRole("button", { name }));
  await act(async () => {});
};

const openDetail = () => fireEvent.click(screen.getByRole("link", { name: "open detail" }));

describe("FavoriteRemoveButtonContainer (integration)", () => {
  beforeEach(() => {
    localStorage.setItem("auth_token", "tok-123");
    removeFavoriteMock.mockReset().mockResolvedValue(undefined as never);
    getFavoritesMock.mockReset().mockResolvedValue([favorite]);
  });

  afterEach(() => {
    localStorage.clear();
  });

  test("一覧ページで解除すると、別ページのボタンが未登録表示になる", async () => {
    await renderApp();
    await clickButton("Favorited");
    openDetail();

    expect(screen.getByRole("button", { name: "Add to favorites" })).toBeInTheDocument();
  });

  test("解除に失敗した場合は、別ページのボタンも登録済み表示のまま", async () => {
    removeFavoriteMock.mockRejectedValue(new Error("HTTP 500"));
    await renderApp();
    await clickButton("Favorited");
    openDetail();

    expect(screen.getByRole("button", { name: "Favorited" })).toBeInTheDocument();
  });
});
