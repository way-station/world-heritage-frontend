/** @jest-environment jsdom */

import { act, fireEvent, render, screen } from "@testing-library/react";
import { Link, MemoryRouter, Route, Routes } from "react-router-dom";
import type { ApiWorldHeritageDto } from "../../../../../domain/types";
import { addFavorite, getFavorites, removeFavorite } from "../../apis";
import { FavoritesLookupProvider } from "../../FavoritesLookupProvider";
import { FavoriteButtonContainer } from "../favorite-button-container";

jest.mock("@shared/auth/AuthHooks.ts", () => {
  const auth = { user: { id: 1 } };
  return { useAuth: () => auth };
});

// Provider とフックはモックせず、API 層だけを差し替える。
jest.mock("../../apis", () => ({
  addFavorite: jest.fn(),
  getFavorites: jest.fn(),
  removeFavorite: jest.fn(),
}));

const getFavoritesMock = getFavorites as jest.MockedFunction<typeof getFavorites>;
const removeFavoriteMock = removeFavorite as jest.MockedFunction<typeof removeFavorite>;
const addFavoriteMock = addFavorite as jest.MockedFunction<typeof addFavorite>;

const favorite = { id: 42 } as unknown as ApiWorldHeritageDto;

// ページごとに構造を変え、実際のページ遷移と同じくボタンが作り直されるようにする。
const renderApp = async () => {
  render(
    <FavoritesLookupProvider>
      <MemoryRouter initialEntries={["/list"]}>
        <Link to="/detail">open detail</Link>
        <Routes>
          <Route
            path="/list"
            element={
              <ul>
                <li>
                  <FavoriteButtonContainer heritageId={42} />
                </li>
              </ul>
            }
          />
          <Route
            path="/detail"
            element={
              <section>
                <FavoriteButtonContainer heritageId={42} />
              </section>
            }
          />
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

describe("FavoriteButtonContainer (integration)", () => {
  beforeEach(() => {
    localStorage.setItem("auth_token", "tok-123");
    addFavoriteMock.mockReset().mockResolvedValue(undefined as never);
    removeFavoriteMock.mockReset().mockResolvedValue(undefined as never);
    getFavoritesMock.mockReset().mockResolvedValue([]);
  });

  afterEach(() => {
    localStorage.clear();
  });

  test("追加後に別ページへ移っても登録済み表示になり、押すと解除リクエストになる", async () => {
    await renderApp();
    await clickButton("Add to favorites");
    openDetail();

    await clickButton("Favorited");

    expect(addFavoriteMock).toHaveBeenCalledTimes(1);
    expect(removeFavoriteMock).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Add to favorites" })).toBeInTheDocument();
  });

  test("解除後に別ページへ移っても未登録表示になる", async () => {
    getFavoritesMock.mockResolvedValue([favorite]);
    await renderApp();
    await clickButton("Favorited");
    openDetail();

    expect(screen.getByRole("button", { name: "Add to favorites" })).toBeInTheDocument();
  });
});
