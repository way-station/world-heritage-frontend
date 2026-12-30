import { useCallback, useEffect, useRef, useState } from "react";
import { isAbortError } from "../utils/is-abort-error.ts";

type State<T> = {
  data: T | null;
  isSuccess: boolean;
  isLoading: boolean;
  error: unknown;
};

/**
 * Runs `mutate` when `submit` is called. Submitting again aborts the previous request,
 * and only the latest request changes the state.
 * `mutate` should be stable (useCallback or a module-level function) to keep `submit` stable.
 */
export function useAsyncMutation<Args extends unknown[], T>(
  mutate: (signal: AbortSignal, ...args: Args) => Promise<T>,
) {
  const [state, setState] = useState<State<T>>({
    data: null,
    isSuccess: false,
    isLoading: false,
    error: null,
  });
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  /** Resolves to true on success and false on failure or abort. Never rejects. */
  const submit = useCallback(
    async (...args: Args): Promise<boolean> => {
      abortRef.current?.abort();
      const abortController = new AbortController();
      abortRef.current = abortController;
      const { signal } = abortController;

      setState((previous) => ({ ...previous, isLoading: true, error: null }));

      try {
        const data = await mutate(signal, ...args);
        if (!signal.aborted) {
          setState({ data, isSuccess: true, isLoading: false, error: null });
        }
        return true;
      } catch (error) {
        if (!signal.aborted) {
          setState((previous) => ({
            ...previous,
            isLoading: false,
            error: isAbortError(error) ? null : error,
          }));
        }
        return false;
      }
    },
    [mutate],
  );

  return { submit, ...state };
}
