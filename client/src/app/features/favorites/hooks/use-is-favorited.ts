import { useCallback, useState } from "react";
import { getFavorites } from "../apis";
import { toFavoriteIdLookup, type FavoriteIdLookup } from "../mappers/to-favorite-id-lookup";
import { getStoredToken } from "@shared/auth/token-storage.ts";
import { useAsyncQuery } from "@shared/hooks/use-async-query.ts";

const fetchLookup = async (signal: AbortSignal): Promise<FavoriteIdLookup> => {
  const token = getStoredToken();
  if (!token) return {};
  return toFavoriteIdLookup(await getFavorites(token, { signal }));
};

export function useIsFavorited(enabled: boolean) {
  const { data: lookup, isLoading, error } = useAsyncQuery(fetchLookup, { enabled });
  // 取得結果とは別に持ち、取得中に追加・解除しても後から届いた応答で上書きされないようにする。
  const [changes, setChanges] = useState<Record<number, boolean>>({});

  const isFavorited = useCallback(
    (heritageId: number) => changes[heritageId] ?? Boolean(lookup?.[heritageId]),
    [changes, lookup],
  );

  const setFavorited = useCallback((heritageId: number, favorited: boolean) => {
    setChanges((current) => ({ ...current, [heritageId]: favorited }));
  }, []);

  return { isFavorited, setFavorited, isLoading, error };
}
