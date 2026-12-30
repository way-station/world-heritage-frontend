/** @jest-environment jsdom */

import { StrictMode } from "react";
import { act, renderHook } from "@testing-library/react";
import { useAsyncQuery } from "../use-async-query";

type Request = {
  signal: AbortSignal;
  resolve: (value: string) => void;
  reject: (error: unknown) => void;
};

/** fetch と同じく、abort されると AbortError で reject する。 */
const createFetcher = () => {
  const requests: Request[] = [];
  const fetcher = (signal: AbortSignal) =>
    new Promise<string>((resolve, reject) => {
      signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
      requests.push({ signal, resolve, reject });
    });
  return { fetcher, requests };
};

type Props = { fetcher: (signal: AbortSignal) => Promise<string>; enabled?: boolean };

/** 途中のレンダーも含めて確認できるよう、全レンダーの結果を記録する。 */
const renderQuery = (initialProps: Props) => {
  const renders: Array<{ isLoading: boolean; data: string | null }> = [];
  const view = renderHook(
    ({ fetcher, enabled }: Props) => {
      const query = useAsyncQuery(fetcher, { enabled });
      renders.push({ isLoading: query.isLoading, data: query.data });
      return query;
    },
    { initialProps },
  );
  return { ...view, renders };
};

describe("useAsyncQuery", () => {
  test("初回レンダーから isLoading=true で、成功すると data が入る", async () => {
    const { fetcher, requests } = createFetcher();
    const { result, renders } = renderQuery({ fetcher });
    expect(renders[0]).toEqual({ isLoading: true, data: null });

    await act(async () => requests[0].resolve("A"));

    expect(result.current).toMatchObject({ data: "A", isLoading: false, error: null });
    expect(requests).toHaveLength(1);
  });

  test("失敗すると error が入り、data は null になる", async () => {
    const { fetcher, requests } = createFetcher();
    const { result } = renderQuery({ fetcher });
    const boom = new Error("boom");

    await act(async () => requests[0].reject(boom));

    expect(result.current).toMatchObject({ data: null, isLoading: false, error: boom });
  });

  test("差し替え時は、新しいリクエストが終わるまで isLoading=true のまま", async () => {
    const first = createFetcher();
    const second = createFetcher();
    const { result, rerender, renders } = renderQuery({ fetcher: first.fetcher });

    await act(async () => rerender({ fetcher: second.fetcher }));

    expect(first.requests[0].signal.aborted).toBe(true);
    expect(renders.every(({ isLoading }) => isLoading)).toBe(true);

    await act(async () => second.requests[0].resolve("B"));
    expect(result.current).toMatchObject({ data: "B", isLoading: false, error: null });
  });

  test("取得後に差し替えても、一度も読み込み完了に見えない", async () => {
    const first = createFetcher();
    const second = createFetcher();
    const { rerender, renders } = renderQuery({ fetcher: first.fetcher });
    await act(async () => first.requests[0].resolve("A"));

    renders.length = 0;
    await act(async () => rerender({ fetcher: second.fetcher }));

    expect(renders.length).toBeGreaterThan(0);
    expect(renders.every(({ isLoading, data }) => isLoading && data === "A")).toBe(true);
  });

  test("abort を無視して遅れて届いた結果で上書きしない", async () => {
    let resolveFirst!: (value: string) => void;
    const ignoresAbort = () => new Promise<string>((resolve) => (resolveFirst = resolve));
    const second = createFetcher();
    const { result, rerender } = renderQuery({ fetcher: ignoresAbort });

    rerender({ fetcher: second.fetcher });
    await act(async () => second.requests[0].resolve("B"));
    await act(async () => resolveFirst("A"));

    expect(result.current.data).toBe("B");
  });

  test("refetch は前のリクエストを abort して取得し直し、error を消す", async () => {
    const { fetcher, requests } = createFetcher();
    const { result } = renderQuery({ fetcher });
    await act(async () => requests[0].reject(new Error("boom")));

    act(() => result.current.refetch());
    expect(result.current).toMatchObject({ isLoading: true, error: null });

    act(() => result.current.refetch());
    expect(requests[1].signal.aborted).toBe(true);

    await act(async () => requests[2].resolve("A"));
    expect(result.current).toMatchObject({ data: "A", isLoading: false, error: null });
  });

  test("enabled=false の間は取得せず、有効になると取得する", async () => {
    const { fetcher, requests } = createFetcher();
    const { result, rerender } = renderQuery({ fetcher, enabled: false });
    expect(result.current).toMatchObject({ data: null, isLoading: false, error: null });
    expect(requests).toHaveLength(0);

    rerender({ fetcher, enabled: true });
    expect(result.current.isLoading).toBe(true);
    await act(async () => requests[0].resolve("A"));
    expect(result.current.data).toBe("A");

    rerender({ fetcher, enabled: false });
    expect(result.current).toMatchObject({ data: null, isLoading: false });

    rerender({ fetcher, enabled: true });
    expect(result.current).toMatchObject({ data: null, isLoading: true });
  });

  test("unmount 時にリクエストを abort する", () => {
    const { fetcher, requests } = createFetcher();
    const { unmount } = renderQuery({ fetcher });
    unmount();
    expect(requests[0].signal.aborted).toBe(true);
  });

  test("StrictMode でも読み込みが完了する", async () => {
    const { fetcher, requests } = createFetcher();
    const { result } = renderHook(() => useAsyncQuery(fetcher), { wrapper: StrictMode });

    await act(async () => requests[requests.length - 1].resolve("A"));
    expect(result.current).toMatchObject({ data: "A", isLoading: false });
  });
});
