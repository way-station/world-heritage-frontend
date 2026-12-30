/** @jest-environment jsdom */

import { act, fireEvent, render, screen } from "@testing-library/react";
import { AuthProvider } from "@shared/auth/AuthProvider";
import { useAuth } from "@shared/auth/AuthHooks";
import { getCurrentUser } from "@features/auth/apis";
import type { ApiCurrentUserDto } from "@features/auth/apis/auth-api";
import type { ApiWorldHeritageDto } from "../../../../domain/types";
import { getFavorites } from "../apis";
import { FavoritesLookupProvider } from "../FavoritesLookupProvider";
import { useFavoritesLookup } from "../hooks/use-favorites-lookup";

// Provider とフックはモックせず、API 層だけを差し替える。
jest.mock("@features/auth/apis", () => ({ getCurrentUser: jest.fn() }));
jest.mock("../apis", () => ({ getFavorites: jest.fn() }));

const getCurrentUserMock = getCurrentUser as jest.MockedFunction<typeof getCurrentUser>;
const getFavoritesMock = getFavorites as jest.MockedFunction<typeof getFavorites>;

const userOf = (id: number): ApiCurrentUserDto => ({
  id,
  first_name: "Taro",
  last_name: "Yamada",
  email: `user${id}@example.com`,
});

function Probe() {
  const { setUser } = useAuth();
  const { isFavorited, setFavorited } = useFavoritesLookup();
  return (
    <>
      <div data-testid="state">{isFavorited(1) ? "favorited" : "not-favorited"}</div>
      <button onClick={() => setFavorited(1, true)}>add</button>
      <button onClick={() => setUser(userOf(2))}>switch user</button>
    </>
  );
}

const renderApp = async () => {
  render(
    <AuthProvider>
      <FavoritesLookupProvider>
        <Probe />
      </FavoritesLookupProvider>
    </AuthProvider>,
  );
  await act(async () => {});
};

describe("FavoritesLookupProvider (integration)", () => {
  beforeEach(() => {
    localStorage.setItem("auth_token", "tok-123");
    getCurrentUserMock.mockReset().mockResolvedValue(userOf(1));
    getFavoritesMock.mockReset().mockResolvedValue([] as ApiWorldHeritageDto[]);
  });

  afterEach(() => {
    localStorage.clear();
  });

  test("ユーザーが切り替わると、前のユーザーの追加結果は残らない", async () => {
    await renderApp();
    fireEvent.click(screen.getByRole("button", { name: "add" }));
    expect(screen.getByTestId("state")).toHaveTextContent(/^favorited$/);

    fireEvent.click(screen.getByRole("button", { name: "switch user" }));
    await act(async () => {});

    expect(screen.getByTestId("state")).toHaveTextContent("not-favorited");
  });

  test("ログイン済みの初回ロードで、お気に入りの取得は 1 回だけ", async () => {
    await renderApp();

    expect(getFavoritesMock).toHaveBeenCalledTimes(1);
  });

  test("トークンが無効で未ログインになる場合は、お気に入りを取得しない", async () => {
    getCurrentUserMock.mockResolvedValue(null);
    await renderApp();

    expect(getFavoritesMock).not.toHaveBeenCalled();
  });
});
