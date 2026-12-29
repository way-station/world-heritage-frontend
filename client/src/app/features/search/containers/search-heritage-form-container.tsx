import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { HeritageSearchParams, IdSortOption, SearchValues } from "../../../../domain/types";
import {
  parseHeritageSearchParams,
  serializeHeritageSearchParams,
} from "../mapper/search-heritages.params";
import { DEFAULT_HERITAGE_SEARCH_PARAMS as SEARCH_PARAMS } from "../mapper/search-heritage.types";
import { mergeSearchValues, toHeritageSearchParams, toSearchValues } from "../mapper/search-values";
import { HeritageSubHeader } from "@features/top/components/HeritageSubHeader";

const DEFAULT_TOP_PER_PAGE = 30;
const DEFAULT_ORDER: IdSortOption = "asc";

export function SearchHeritageFormContainer() {
  const location = useLocation();
  const navigate = useNavigate();

  const params: HeritageSearchParams = useMemo(() => {
    const parsed = parseHeritageSearchParams(location.search);
    return {
      ...SEARCH_PARAMS,
      ...parsed,
      current_page: parsed.current_page ?? 1,
      per_page: parsed.per_page ?? DEFAULT_TOP_PER_PAGE,
      order: parsed.order ?? DEFAULT_ORDER,
    };
  }, [location.search]);

  const [draft, setDraft] = useState<SearchValues>(() => toSearchValues(params));

  useEffect(() => {
    setDraft(toSearchValues(params));
  }, [params]);

  const handleChange = useCallback((next: SearchValues) => {
    setDraft(next);
  }, []);

  const handleSubmit = useCallback(
    (query: Partial<SearchValues>) => {
      const merged = mergeSearchValues(draft, query);
      const nextParams = toHeritageSearchParams(merged, {
        per_page: params.per_page,
        order: params.order,
      });

      const baseSearch = serializeHeritageSearchParams(nextParams);
      const currentLang = new URLSearchParams(location.search).get("lang");
      const finalParams = new URLSearchParams(
        baseSearch.startsWith("?") ? baseSearch.slice(1) : baseSearch,
      );
      if (currentLang === "ja") finalParams.set("lang", "ja");
      const finalQueryString = finalParams.toString();
      const search = finalQueryString ? `?${finalQueryString}` : "";

      navigate({ pathname: "/heritages/results", search }, { replace: false });
      setDraft(merged);
    },
    [draft, navigate, params.per_page, params.order, location.search],
  );

  return <HeritageSubHeader value={draft} onChange={handleChange} onSubmit={handleSubmit} />;
}
