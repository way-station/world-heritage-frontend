/** @jest-environment jsdom */

import { jest } from "@jest/globals";

const clearAuthMock = jest.fn();
const getStoredTokenMock = jest.fn();

jest.mock("../../apis", () => ({
  logout: jest.fn(),
}));

jest.mock("@shared/auth/token-storage.ts", () => ({
  getStoredToken: getStoredTokenMock,
}));

jest.mock("@shared/auth/AuthHooks.ts", () => ({
  useAuth: () => ({ clearAuth: clearAuthMock }),
}));

import { renderHook, act, waitFor } from "@testing-library/react";
import { describe, test, expect, beforeEach } from "@jest/globals";
import { useLogout } from "../use-logout";
import { logout } from "../../apis";

const logoutMock = logout as jest.MockedFunction<typeof logout>;
const TOKEN = "1|abcdef";

type Deferred<T> = {
  promise: Promise<T>;
  resolve: (v: T) => void;
  reject: (e: unknown) => void;
};
const deferred = <T>(): Deferred<T> => {
  let resolve!: (v: T) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

describe("useLogout", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getStoredTokenMock.mockReturnValue(TOKEN);
  });

  test("初期状態: isLoading=false, error=null", () => {
    const { result } = renderHook(() => useLogout());

    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  test("成功パス: logout 呼び出し後、認証状態が破棄される", async () => {
    const d = deferred<void>();
    logoutMock.mockImplementation(() => d.promise);

    const { result } = renderHook(() => useLogout());

    let submitPromise!: Promise<boolean>;
    act(() => {
      submitPromise = result.current.submit();
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(true);
    });

    await act(async () => {
      d.resolve(undefined);
      await submitPromise;
    });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(await submitPromise).toBe(true);
    expect(logoutMock).toHaveBeenCalledWith(
      TOKEN,
      expect.objectContaining({ signal: expect.any(Object) }),
    );
    expect(clearAuthMock).toHaveBeenCalledTimes(1);
  });

  test("失敗パス: error に反映され、認証状態は破棄される", async () => {
    const boom = new Error("boom");
    logoutMock.mockRejectedValue(boom);

    const { result } = renderHook(() => useLogout());

    let submitPromise!: Promise<boolean>;
    await act(async () => {
      submitPromise = result.current.submit();
      await submitPromise;
    });

    expect(await submitPromise).toBe(false);
    expect(result.current.error).toBe(boom);
    expect(clearAuthMock).toHaveBeenCalledTimes(1);
  });

  test("トークンが無い場合: API を呼ばずに認証状態を破棄する", async () => {
    getStoredTokenMock.mockReturnValue(null);

    const { result } = renderHook(() => useLogout());
    await act(async () => {
      await result.current.submit();
    });

    expect(logoutMock).not.toHaveBeenCalled();
    expect(clearAuthMock).toHaveBeenCalledTimes(1);
  });
});
