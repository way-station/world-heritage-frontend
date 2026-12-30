/** @jest-environment jsdom */

import { act, renderHook } from "@testing-library/react";
import { useAsyncMutation } from "../use-async-mutation";

type Request = {
  signal: AbortSignal;
  id: number;
  resolve: (value: string) => void;
  reject: (error: unknown) => void;
};

/** fetch と同じく、abort されると AbortError で reject する。 */
const setup = () => {
  const requests: Request[] = [];
  const mutate = (signal: AbortSignal, id: number) =>
    new Promise<string>((resolve, reject) => {
      signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
      requests.push({ signal, id, resolve, reject });
    });
  return { requests, ...renderHook(() => useAsyncMutation(mutate)) };
};

describe("useAsyncMutation", () => {
  test("submit するまでは何もしない", () => {
    const { result, requests } = setup();
    expect(result.current).toMatchObject({
      data: null,
      isSuccess: false,
      isLoading: false,
      error: null,
    });
    expect(requests).toHaveLength(0);
  });

  test("成功: 引数を渡して実行し、data が入り true を返す", async () => {
    const { result, requests } = setup();
    let submitted!: Promise<boolean>;
    act(() => void (submitted = result.current.submit(42)));
    expect(result.current.isLoading).toBe(true);
    expect(requests[0].id).toBe(42);

    await act(async () => requests[0].resolve("A"));

    expect(await submitted).toBe(true);
    expect(result.current).toMatchObject({
      data: "A",
      isSuccess: true,
      isLoading: false,
      error: null,
    });
  });

  test("失敗: error が入り false を返す。再送信すると error は消える", async () => {
    const { result, requests } = setup();
    const boom = new Error("boom");
    let submitted!: Promise<boolean>;
    act(() => void (submitted = result.current.submit(1)));
    await act(async () => requests[0].reject(boom));

    expect(await submitted).toBe(false);
    expect(result.current).toMatchObject({ isSuccess: false, isLoading: false, error: boom });

    act(() => void result.current.submit(1));
    expect(result.current).toMatchObject({ isLoading: true, error: null });
  });

  test("再送信時は、最後のリクエストが終わるまで isLoading=true のまま", async () => {
    const { result, requests } = setup();
    let first!: Promise<boolean>;
    act(() => void (first = result.current.submit(1)));
    await act(async () => void result.current.submit(2));

    expect(requests[0].signal.aborted).toBe(true);
    expect(await first).toBe(false);
    expect(result.current).toMatchObject({ isLoading: true, error: null });

    await act(async () => requests[1].resolve("B"));
    expect(result.current).toMatchObject({ data: "B", isLoading: false });
  });

  test("unmount 時にリクエストを abort する", () => {
    const { result, requests, unmount } = setup();
    act(() => void result.current.submit(1));
    unmount();
    expect(requests[0].signal.aborted).toBe(true);
  });
});
