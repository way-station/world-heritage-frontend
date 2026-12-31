export type BreadcrumbLabelKey = "breadcrumbHeritages" | "breadcrumbSearchResults";

export interface RouteConfig {
  path: string;
  labelKey?: BreadcrumbLabelKey; // key in ui.json; omitted when the page sets its own label
  parent?: string | null;
  isDynamic?: boolean; // flag to indicate if the route has dynamic segments
}
