import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import type { WorldHeritageDetailVm, SearchValues } from "../../../../../domain/types.ts";
import { HeritageSubHeader } from "../HeritageSubHeader.tsx";
import { HeritageHero } from "./HeritageHero";
import { HeritageOverViewSection } from "./HeritageOverviewSection";
import { HeritageSidebar } from "./HeritageSidebar";
import { HeritageGallery } from "./HeritageGallery";
import { hasCoordinates } from "./coordinates.ts";
import { Lightbox } from "./Lightbox.tsx";
import { DetailHeritageMap } from "@features/top/components/heritage-detail/DetailHeritageMap.tsx";
import { useSetBreadcrumbLabel } from "@features/breadcrumbs/BreadCrumbHooks.ts";
import { BreadcrumbList } from "@shared/components/BreadcrumbList.tsx";
import { useText } from "@shared/locale/ui-text.ts";
import { serializeHeritageSearchParams } from "@features/search/mapper/search-heritages.params.ts";
import {
  mergeSearchValues,
  toHeritageSearchParams,
} from "@features/search/mapper/search-values.ts";

const DEFAULT_SEARCH: SearchValues = {
  region: "",
  category: "",
  keyword: "",
  yearInscribedFrom: "",
  yearInscribedTo: "",
  isEndangered: false,
  criteria: [],
};

const formatCriteriaInline = (criteria: string[] | undefined) =>
  criteria?.length ? criteria.map((c) => `(${c})`).join("") : "—";

function HeritageDetailTabs({
  items,
}: {
  items: readonly {
    label: string;
    href: `#${string}`;
  }[];
}) {
  return (
    <nav
      aria-label="Heritage sections"
      className="flex gap-6 overflow-x-auto border-b border-zinc-900 text-sm font-semibold md:text-base"
    >
      {items.map((text) => (
        <a
          key={text.href}
          href={text.href}
          className="whitespace-nowrap border-b-2 border-transparent py-3 text-zinc-900 hover:border-zinc-900"
        >
          {text.label}
        </a>
      ))}
    </nav>
  );
}

// Key exam info: visible without scrolling on all screen sizes.
function KeyExamInfo({ item }: { item: WorldHeritageDetailVm }) {
  const text = useText();
  return (
    <div className="mt-4 px-[5%]">
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <div>
          <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide">
            {text.region}
          </div>
          <div className="text-sm font-semibold text-zinc-900">
            {text.regionLabels[item.region] ?? "—"}
          </div>
        </div>
        <div>
          <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide">
            {text.category}
          </div>
          <div className="text-sm font-semibold text-zinc-900">
            {text.categoryLabels[item.category] ?? "—"}
          </div>
        </div>
        <div>
          <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide">
            {text.yearInscribed}
          </div>
          <div className="text-sm font-semibold text-zinc-900">{item.yearInscribed ?? "—"}</div>
        </div>
        <div>
          <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide">
            {text.criteria}
          </div>
          <div className="text-sm font-semibold text-zinc-900">
            {formatCriteriaInline(item.criteria)}
          </div>
        </div>
      </div>
    </div>
  );
}

export function HeritageDetailLayout({ item }: { item: WorldHeritageDetailVm }) {
  const [search, setSearch] = useState<SearchValues>(DEFAULT_SEARCH);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const setLabel = useSetBreadcrumbLabel();
  const navigate = useNavigate();
  const text = useText();
  const tabs: readonly { label: string; href: `#${string}` }[] = [
    { label: text.description, href: "#content" },
    ...(hasCoordinates(item.latitude, item.longitude)
      ? [{ label: text.maps, href: "#geo-map" as const }]
      : []),
    ...(item.images?.length ? [{ label: text.gallery, href: "#gallery" as const }] : []),
  ];

  const handleSubmit = (q: Partial<SearchValues>) => {
    const next = mergeSearchValues(search, q);
    setSearch(next);
    navigate({
      pathname: "/heritages/results",
      search: serializeHeritageSearchParams(toHeritageSearchParams(next)),
    });
  };

  useEffect(() => {
    if (item.id && item.title) {
      setLabel(`/heritages/${item.id}`, item.title);
    }
  }, [item.id, item.title, setLabel]);

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      {isSearchOpen ? (
        <HeritageSubHeader
          value={search}
          onChange={setSearch}
          onSubmit={handleSubmit}
          onClose={() => setIsSearchOpen(false)}
        />
      ) : (
        <div className="border-b border-zinc-900">
          <div className="px-[5%] py-2">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="inline-flex items-center gap-2 py-1.5 text-sm font-semibold text-zinc-900 hover:underline"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              {text.searchOtherSites}
            </button>
          </div>
        </div>
      )}

      <div className="mt-6 px-[5%] md:mt-8">
        <HeritageDetailTabs items={tabs} />
      </div>

      <div className="mt-4 px-[5%]">
        <BreadcrumbList />
      </div>

      {/* Hero image */}
      <HeritageHero item={item} />

      {/* Key exam info: always visible */}
      <KeyExamInfo item={item} />

      {/* The anchor stays outside the mobile-only map: on PC it sits level with the sidebar map. */}
      <div id="geo-map">
        <div className="mt-6 px-[5%] lg:hidden">
          <DetailHeritageMap latitude={item.latitude} longitude={item.longitude} />
        </div>
      </div>

      <main className="px-[5%] pb-16 pt-8">
        <div className="grid gap-6 lg:gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          {/* Left: Overview → Gallery */}
          <div className="space-y-8" id="content">
            <HeritageOverViewSection item={item} />
            <HeritageGallery
              images={item.images}
              onSelectImage={setLightboxIndex}
              onOpenGallery={() => navigate(`/heritages/${item.id}/gallery`)}
            />
          </div>

          {/* Right: Sidebar (PC only) */}
          <div className="lg:sticky lg:top-24">
            <HeritageSidebar item={item} />
          </div>
        </div>
      </main>

      <Lightbox
        images={item.images}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </div>
  );
}
