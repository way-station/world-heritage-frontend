import * as React from "react";
import { toWorldHeritageListVm } from "@features/heritages/mappers/to-world-heritage-vm.ts";
import type {
  IdSortOption,
  Pagination,
  StudyRegion,
  WorldHeritageVm,
} from "../../../../domain/types";
import { fetchTopPage } from "@features/top/apis";
import { useLocale } from "@shared/locale/LocaleHooks.ts";
import { useAsyncQuery } from "@shared/hooks/use-async-query.ts";

type Filters = {
  category: string | null;
  region: StudyRegion | null;
};

const initialFilters: Filters = {
  category: null,
  region: null,
};

const initialPagination: Pagination = {
  current_page: 1,
  per_page: 30,
  total: 0,
  last_page: 1,
};

const NO_ITEMS: WorldHeritageVm[] = [];

export function useTopPage(args: { currentPage: number; perPage: number; order?: IdSortOption }) {
  const { currentPage, perPage, order = "asc" } = args;
  const { locale } = useLocale();

  const [filters, setFilters] = React.useState<Filters>(initialFilters);

  const fetchPage = React.useCallback(
    async (signal: AbortSignal) => {
      const { items, pagination } = await fetchTopPage({ currentPage, perPage, order, signal });
      return { items: toWorldHeritageListVm(items, locale), pagination };
    },
    [currentPage, perPage, order, locale],
  );
  const { data, isLoading, error, refetch } = useAsyncQuery(fetchPage);
  const rawItems = data?.items ?? NO_ITEMS;

  const setCategory = React.useCallback((category: string | null) => {
    setFilters((f) => ({ ...f, category }));
  }, []);

  const setRegion = React.useCallback((region: StudyRegion | null) => {
    setFilters((f) => ({ ...f, region }));
  }, []);

  const clearFilters = React.useCallback(() => {
    setFilters(initialFilters);
  }, []);

  const hasActiveFilters = Boolean(filters.category || filters.region);

  const categoryOptions = React.useMemo(() => {
    const set = new Set<string>();
    for (const it of rawItems) {
      set.add(it.category);
    }
    return Array.from(set).sort();
  }, [rawItems]);

  const regionOptions = React.useMemo(() => {
    const set = new Set<string>();
    for (const it of rawItems) {
      set.add(it.region);
    }
    return Array.from(set).sort();
  }, [rawItems]);

  const items = React.useMemo(() => {
    const { category, region } = filters;

    return !category && !region
      ? rawItems
      : rawItems.filter((it) => {
          if (category && it.category !== category) return false;
          if (region && it.region !== region) return false;
          return true;
        });
  }, [rawItems, filters]);

  return {
    items,
    rawItems,
    pagination: data?.pagination ?? initialPagination,
    reload: refetch,
    isLoading,
    isError: error != null,
    error,
    filters,
    setCategory,
    setRegion,
    clearFilters,
    hasActiveFilters,
    categoryOptions,
    regionOptions,
  };
}
