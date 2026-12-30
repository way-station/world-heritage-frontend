import { useCallback, useEffect, useState } from "react";
import { isAbortError } from "../utils/is-abort-error.ts";

type Fetcher<T> = (signal: AbortSignal) => Promise<T>;

type Settled<T> = {
  fetcher: Fetcher<T>;
  reloadCount: number;
  data: T | null;
  error: unknown;
};

type Options = {
  /** If false, nothing is fetched. Default is true. */
  enabled?: boolean;
};

/**
 * Fetches on mount and again whenever `fetcher` changes.
 * `fetcher` must be stable (useCallback or a module-level function), or it refetches endlessly.
 * While a new request is running, `data` keeps the previous result.
 */
export function useAsyncQuery<T>(fetcher: Fetcher<T>, { enabled = true }: Options = {}) {
  const [settled, setSettled] = useState<Settled<T> | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  const refetch = useCallback(() => setReloadCount((count) => count + 1), []);

  useEffect(() => {
    if (!enabled) {
      setSettled(null);
      return;
    }

    const abortController = new AbortController();
    const { signal } = abortController;

    fetcher(signal)
      .then((data) => {
        if (signal.aborted) return;
        setSettled({ fetcher, reloadCount, data, error: null });
      })
      .catch((error: unknown) => {
        if (signal.aborted) return;
        setSettled((previous) =>
          isAbortError(error)
            ? { fetcher, reloadCount, data: previous?.data ?? null, error: null }
            : { fetcher, reloadCount, data: null, error },
        );
      });

    return () => abortController.abort();
  }, [enabled, fetcher, reloadCount]);

  // Derived during render, so there is no frame where a pending request looks finished.
  const isSettled = settled?.fetcher === fetcher && settled.reloadCount === reloadCount;
  const isLoading = enabled && !isSettled;

  return {
    data: enabled ? (settled?.data ?? null) : null,
    isLoading,
    error: enabled && isSettled ? settled.error : null,
    refetch,
  };
}
