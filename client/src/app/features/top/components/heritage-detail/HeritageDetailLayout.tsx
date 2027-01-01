import { lazy, Suspense, useState, useEffect, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import type { WorldHeritageDetailVm, SearchValues } from "../../../../../domain/types.ts";
import { HeritageSubHeader } from "../HeritageSubHeader.tsx";
import { HeritageHero } from "./HeritageHero";
import { HeritageOverViewSection } from "./HeritageOverviewSection";
import { HeritageLocationFacts } from "./HeritageLocationFacts.tsx";
import { HeritageSidebar } from "./HeritageSidebar";
import { HeritageGallery } from "./HeritageGallery";
import { isCrossContinental } from "@features/constants/state-party-regions.ts";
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

// Loaded separately because of the size of the world outline data.
const WideAreaMap = lazy(() => import("./WideAreaMap.tsx"));
const CrossContinentalMap = lazy(() => import("./CrossContinentalMap.tsx"));

const DEFAULT_SEARCH: SearchValues = {
  region: "",
  category: "",
  keyword: "",
  yearInscribedFrom: "",
  yearInscribedTo: "",
  isEndangered: false,
  criteria: [],
};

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

function MapFigure({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure>
      <div className="h-[300px] bg-[#eef1f2] md:h-[420px]">{children}</div>
      <figcaption className="mt-2 text-[13px] text-zinc-600">{caption}</figcaption>
    </figure>
  );
}

export function HeritageDetailLayout({ item }: { item: WorldHeritageDetailVm }) {
  const [search, setSearch] = useState<SearchValues>(DEFAULT_SEARCH);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const setLabel = useSetBreadcrumbLabel();
  const navigate = useNavigate();
  const text = useText();
  const crossContinental = isCrossContinental(item.statePartyCodes);
  const located = hasCoordinates(item.latitude, item.longitude);
  const hasMap = crossContinental || located;
  const tabs: readonly { label: string; href: `#${string}` }[] = [
    { label: text.description, href: "#content" },
    ...(item.images?.length ? [{ label: text.gallery, href: "#gallery" as const }] : []),
    ...(hasMap ? [{ label: text.maps, href: "#geo-map" as const }] : []),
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

      <div className="mt-2 px-[5%]">
        <HeritageDetailTabs items={tabs} />
      </div>

      <div className="mt-4 px-[5%]">
        <BreadcrumbList />
      </div>

      {/* Site name, key facts and main photo */}
      <HeritageHero item={item} />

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

        {/* The scroll margin keeps the heading clear of the sticky page header. */}
        <section id="geo-map" className="scroll-mt-10 pt-16">
          <h2 className="mb-6 text-[28px] font-bold leading-snug">{text.location}</h2>
          {crossContinental && (
            <Suspense fallback={null}>
              <CrossContinentalMap statePartyCodes={item.statePartyCodes} siteName={item.title} />
            </Suspense>
          )}
          {!crossContinental && located && (
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-4">
              <MapFigure caption={text.detailMap}>
                <DetailHeritageMap latitude={item.latitude} longitude={item.longitude} />
              </MapFigure>
              <MapFigure caption={text.wideAreaMap}>
                <Suspense fallback={null}>
                  <WideAreaMap
                    latitude={item.latitude!}
                    longitude={item.longitude!}
                    region={item.region}
                    siteName={item.title}
                  />
                </Suspense>
              </MapFigure>
            </div>
          )}
          {/* One point says little about a site spread over several continents. */}
          <HeritageLocationFacts item={item} showCoordinates={located && !crossContinental} />
        </section>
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
