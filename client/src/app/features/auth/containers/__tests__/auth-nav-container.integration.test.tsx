/** @jest-environment jsdom */

import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "@shared/auth/AuthProvider";
import { getCurrentUser, logout } from "../../apis";
import { AuthNavContainer } from "../auth-nav-container";

jest.mock("@shared/locale/LocaleHooks", () => ({
  __esModule: true,
  useLocale: () => ({ locale: "en", setLocale: jest.fn(), toggleLocale: jest.fn() }),
}));

// useLogout と AuthProvider はモックせず、API 層だけを差し替える。
jest.mock("@features/auth/apis", () => ({
  getCurrentUser: jest.fn(),
  logout: jest.fn(),
}));

const getCurrentUserMock = getCurrentUser as jest.MockedFunction<typeof getCurrentUser>;
const logoutMock = logout as jest.MockedFunction<typeof logout>;

describe("AuthNavContainer (integration)", () => {
  beforeEach(() => {
    localStorage.setItem("auth_token", "tok-123");
    getCurrentUserMock.mockResolvedValue({
      id: 1,
      first_name: "Taro",
      last_name: "Yamada",
      email: "taro@example.com",
    });
  });

  afterEach(() => {
    localStorage.clear();
  });

  test.each([
    ["成功", () => Promise.resolve()],
    ["401", () => Promise.reject(new Error("HTTP 401"))],
    ["通信エラー", () => Promise.reject(new TypeError("Failed to fetch"))],
  ])(
    "ログアウト API が%sでも未ログイン表示になり、トークンが残らない",
    async (_label, response) => {
      logoutMock.mockImplementation(response);
      render(
        <AuthProvider>
          <MemoryRouter>
            <AuthNavContainer />
          </MemoryRouter>
        </AuthProvider>,
      );

      fireEvent.click(await screen.findByRole("button", { name: "Log out" }));

      expect(await screen.findByRole("link", { name: "Login" })).toBeInTheDocument();
      expect(localStorage.getItem("auth_token")).toBeNull();
    },
  );
});
