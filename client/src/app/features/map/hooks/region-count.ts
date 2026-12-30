import { fetchRegionCount } from "../apis";
import type { RegionCount } from "../../../../domain/types.ts";
import { useAsyncQuery } from "@shared/hooks/use-async-query.ts";

const NO_COUNTS: RegionCount[] = [];

const fetchCounts = (signal: AbortSignal) => fetchRegionCount({ signal });

export function useRegionCount() {
  const { data, isLoading, error } = useAsyncQuery(fetchCounts);

  return { data: data ?? NO_COUNTS, isLoading, error };
}
