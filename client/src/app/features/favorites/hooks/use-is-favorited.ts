import { useCallback, useEffect, useRef, useState } from "react";
import { getFavorites } from "../apis";
import { toFavoriteIdLookup, type FavoriteIdLookup } from "../mappers/to-favorite-id-lookup";
import { getStoredToken } from "@shared/auth/token-storage.ts";

const isAbortError = (element: unknown): boolean => {
  return element instanceof DOMException && element.name === "AbortError";
};

export function useIsFavorited(enabled: boolean) {
  const [lookup, setLookup] = useState<FavoriteIdLookup>({});
  // 取得結果とは別に持ち、取得中に追加・解除しても後から届いた応答で上書きされないようにする。
  const [changes, setChanges] = useState<Record<number, boolean>>({});
  const [isLoading, setLoading] = useState(enabled);
  const [error, setError] = useState<unknown>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const abortController = new AbortController();
    abortRef.current = abortController;

    setLoading(true);
    setError(null);

    const token = enabled ? getStoredToken() : null;
    if (!token) {
      setLookup({});
      setLoading(false);
      return () => abortController.abort();
    }

    getFavorites(token, { signal: abortController.signal })
      .then((dtos) => setLookup(toFavoriteIdLookup(dtos)))
      .catch((element) => {
        if (!isAbortError(element)) setError(element);
      })
      .finally(() => setLoading(false));

    return () => abortController.abort();
  }, [enabled]);

  const isFavorited = useCallback(
    (heritageId: number) => changes[heritageId] ?? Boolean(lookup[heritageId]),
    [changes, lookup],
  );

  const setFavorited = useCallback((heritageId: number, favorited: boolean) => {
    setChanges((current) => ({ ...current, [heritageId]: favorited }));
  }, []);

  return { isFavorited, setFavorited, isLoading, error };
}
