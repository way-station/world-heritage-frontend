import { useCallback } from "react";
import { getFavorites } from "../apis";
import { toWorldHeritageListVm } from "@features/heritages/mappers/to-world-heritage-vm.ts";
import { useLocale } from "@shared/locale/LocaleHooks.ts";
import { getStoredToken } from "@shared/auth/token-storage.ts";
import { useAsyncQuery } from "@shared/hooks/use-async-query.ts";
import type { WorldHeritageVm } from "../../../../domain/types.ts";

const NO_FAVORITES: WorldHeritageVm[] = [];

export function useFavorites() {
  const { locale } = useLocale();

  const fetchFavorites = useCallback(
    async (signal: AbortSignal) => {
      const token = getStoredToken();
      if (!token) return NO_FAVORITES;
      return toWorldHeritageListVm(await getFavorites(token, { signal }), locale);
    },
    [locale],
  );
  const { data, isLoading, error, refetch } = useAsyncQuery(fetchFavorites);

  return { data: data ?? NO_FAVORITES, reload: refetch, isLoading, error };
}
