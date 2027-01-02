import type { WorldHeritageDetailVm } from "../../../../../domain/types.ts";
import { HeritageMetadataList } from "./HeritageMetadataList.tsx";
import { useText } from "@shared/locale/ui-text.ts";

export function HeritageSidebar({ item }: { item: WorldHeritageDetailVm }) {
  const text = useText();

  const metadataItems = item.stateParty ? [{ label: text.stateParty, value: item.stateParty }] : [];

  if (metadataItems.length === 0 && !item.unescoSiteUrl) return null;

  return (
    <aside aria-label="Facts" className="flex flex-col gap-4">
      {/* Heritage Data */}
      <div className="rounded-3xl border border-zinc-200 bg-white/80 shadow-sm backdrop-blur overflow-hidden">
        <div className="px-5 py-4 text-base font-extrabold tracking-tight text-zinc-900">
          {text.heritageData}
        </div>

        <div className="border-t border-zinc-100 px-5 py-4 space-y-3">
          <HeritageMetadataList items={metadataItems} />

          {item.unescoSiteUrl && (
            <a
              href={item.unescoSiteUrl}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={text.viewOnUnesco}
              className="mt-4 inline-flex w-full items-center justify-center rounded-xl
               border border-sky-200 bg-sky-50 px-3 py-2 text-sm font-semibold
               text-sky-900 hover:bg-sky-100"
            >
              {text.viewOnUnesco}
            </a>
          )}
        </div>
      </div>
    </aside>
  );
}
