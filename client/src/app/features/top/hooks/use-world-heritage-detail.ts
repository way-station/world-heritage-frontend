import { useCallback } from "react";
import { toWorldHeritageDetailVm } from "@features/heritages/mappers/to-world-heritage-detail-vm";
import { fetchWorldHeritageDetail } from "../apis";
import { useLocale } from "@shared/locale/LocaleHooks.ts";
import { useAsyncQuery } from "@shared/hooks/use-async-query.ts";

export function useWorldHeritageDetail(id: string | null | undefined) {
  const { locale } = useLocale();

  const fetchDetail = useCallback(
    async (signal: AbortSignal) => {
      if (!id) return null;
      return toWorldHeritageDetailVm(await fetchWorldHeritageDetail(id, { signal }), locale);
    },
    [id, locale],
  );
  const { data, isLoading, error, refetch } = useAsyncQuery(fetchDetail, { enabled: Boolean(id) });

  return { item: data, reload: refetch, isLoading, isError: error != null, error };
}
