import { useLocation } from "react-router-dom";
import { useMemo } from "react";
import { getBreadcrumbSegments, type BreadcrumbSegment } from "@shared/utils/breadCrumb.ts";
import { useText } from "@shared/locale/ui-text.ts";

export const useBreadcrumbs = (dynamicLabels?: Record<string, string>): BreadcrumbSegment[] => {
  const { pathname } = useLocation();
  const text = useText();

  // whenever pathname or the language changes, recalculate the breadcrumb segments
  return useMemo(() => {
    return getBreadcrumbSegments(pathname, text, dynamicLabels);
  }, [pathname, text, dynamicLabels]);
};
