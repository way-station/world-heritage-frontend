import type { HeritageSearchParams, SearchValues } from "../../../../domain/types.ts";
import { DEFAULT_HERITAGE_SEARCH_PARAMS } from "./search-heritage.types.ts";

const toYearOrNull = (value: string): number | null => {
  const trimmed = value.trim();
  if (trimmed === "") return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? Math.floor(parsed) : null;
};

const toYearText = (year: number | null): string => (year === null ? "" : String(year));

// HeritageSearchForm は空の項目を undefined で渡すため、undefined は「変更なし」として扱う。
export const mergeSearchValues = (
  current: SearchValues,
  patch: Partial<SearchValues>,
): SearchValues => ({
  region: patch.region ?? current.region,
  category: patch.category ?? current.category,
  keyword: patch.keyword ?? current.keyword,
  yearInscribedFrom: patch.yearInscribedFrom ?? current.yearInscribedFrom,
  yearInscribedTo: patch.yearInscribedTo ?? current.yearInscribedTo,
  isEndangered: patch.isEndangered ?? current.isEndangered,
  criteria: patch.criteria ?? current.criteria,
});

export const toSearchValues = (params: HeritageSearchParams): SearchValues => ({
  region: params.region ?? "",
  category: params.category ?? "",
  keyword: params.search_query ?? "",
  yearInscribedFrom: toYearText(params.year_inscribed_from),
  yearInscribedTo: toYearText(params.year_inscribed_to),
  isEndangered: params.is_endangered === true,
  criteria: params.criteria,
});

// 新しい検索は常に 1 ページ目から始める。表示件数と並び順は呼び出し側が必要に応じて引き継ぐ。
export const toHeritageSearchParams = (
  values: SearchValues,
  listOptions: Partial<Pick<HeritageSearchParams, "per_page" | "order">> = {},
): HeritageSearchParams => ({
  ...DEFAULT_HERITAGE_SEARCH_PARAMS,
  ...listOptions,
  search_query: values.keyword.trim() || null,
  region: values.region || null,
  category: values.category || null,
  year_inscribed_from: toYearOrNull(values.yearInscribedFrom),
  year_inscribed_to: toYearOrNull(values.yearInscribedTo),
  is_endangered: values.isEndangered ? true : null,
  criteria: values.criteria,
  current_page: 1,
});
