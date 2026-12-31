import type { RouteConfig } from "@shared/types/routes";

export const breadcrumbMap: Record<string, RouteConfig> = {
  "/heritages": {
    path: "/heritages",
    labelKey: "breadcrumbHeritages",
    parent: null,
    isDynamic: false,
  },
  "/heritages/results": {
    path: "/heritages/results",
    labelKey: "breadcrumbSearchResults",
    parent: "/heritages",
    isDynamic: false,
  },
  "/heritages/:id": {
    path: "/heritages/:id",
    parent: "/heritages",
    isDynamic: true,
  },
};
