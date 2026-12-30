import { useCallback, useMemo } from "react";
import type { HeritageSearchParams } from "../../../../domain/types.ts";
import { fetchSearchHeritagesResult } from "../apis";
import type { SearchParams } from "../apis/search-api";
import { useAsyncQuery } from "@shared/hooks/use-async-query.ts";

const toSearchParams = (params: HeritageSearchParams): SearchParams => ({
  keyword: params.search_query ?? undefined,
  region: params.region ?? undefined,
  category: params.category ?? undefined,
  yearInscribedFrom: params.year_inscribed_from ?? undefined,
  yearInscribedTo: params.year_inscribed_to ?? undefined,
  isEndangered: params.is_endangered === true ? true : undefined,
  criteria: params.criteria.length > 0 ? params.criteria : undefined,
  currentPage: params.current_page,
  perPage: params.per_page,
});

type Options = {
  /** If false, the API call is skipped. Default is true. */
  enabled?: boolean;
};

export function useHeritageSearchQuery(
  params: HeritageSearchParams,
  { enabled = true }: Options = {},
) {
  // Compare params by value so that callers passing a new object on every render
  // do not trigger an endless refetch loop.
  const requestKey = JSON.stringify(toSearchParams(params));
  const request = useMemo(() => JSON.parse(requestKey) as SearchParams, [requestKey]);

  const fetchResult = useCallback(
    (signal: AbortSignal) => fetchSearchHeritagesResult(request, { signal }),
    [request],
  );

  return useAsyncQuery(fetchResult, { enabled });
}
