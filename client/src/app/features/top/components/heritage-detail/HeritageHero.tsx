import type { WorldHeritageDetailVm, WorldHeritageImageVm } from "../../../../../domain/types.ts";
import { HeritageKeyFacts } from "./HeritageKeyFacts.tsx";
import { useText } from "@shared/locale/ui-text.ts";
import { FavoriteButtonContainer } from "@features/favorites/containers/favorite-button-container.tsx";

const LONG_TITLE_LENGTH = 16;

export function HeritageHero({ item }: { item: WorldHeritageDetailVm }) {
  const text = useText();
  const primaryImage: WorldHeritageImageVm | undefined =
    item.images.find((img) => img.isPrimary) ?? item.images[0];

  // Long names (mostly English) would fill the screen at the largest size.
  const titleSize =
    item.title.length > LONG_TITLE_LENGTH
      ? "text-[clamp(2rem,4.5vw,3.5rem)]"
      : "text-[clamp(3rem,7.5vw,6rem)]";

  return (
    <header className="pb-6">
      <div className="flex items-end justify-between gap-6 px-[5%] pb-6">
        <div className="min-w-0">
          <h1 className={`${titleSize} break-words font-bold leading-[1.1]`}>{item.title}</h1>
          {item.displaySubName && (
            <p lang="en" className="mt-3 text-xl leading-snug text-zinc-600">
              {item.displaySubName}
            </p>
          )}
        </div>
        <FavoriteButtonContainer heritageId={item.id} className="shrink-0" />
      </div>

      {/* On wide screens the photo runs to the right edge of the page. */}
      <div className="grid gap-6 px-[5%] lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-12 lg:pr-0">
        <HeritageKeyFacts item={item} />
        {primaryImage ? (
          <figure>
            <img
              src={primaryImage.url}
              alt={primaryImage.alt ?? ""}
              referrerPolicy="no-referrer"
              className="aspect-video max-h-[600px] w-full bg-zinc-200 object-cover"
            />
            {(primaryImage.credit || item.unescoSiteUrl) && (
              <figcaption className="mt-2 flex items-center justify-between gap-3 text-[13px] text-zinc-600 lg:pr-[6%]">
                <span className="truncate">
                  {primaryImage.credit ? `© ${primaryImage.credit}` : ""}
                </span>
                {item.unescoSiteUrl && (
                  <a
                    href={item.unescoSiteUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="shrink-0 text-zinc-900 underline underline-offset-4"
                  >
                    {text.viewOnUnesco}
                  </a>
                )}
              </figcaption>
            )}
          </figure>
        ) : (
          <p className="bg-zinc-100 p-10 text-sm text-zinc-600">{text.noImage}</p>
        )}
      </div>
    </header>
  );
}
