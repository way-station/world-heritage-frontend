import type { ReactNode } from "react";
import type { WorldHeritageDetailVm } from "../../../../../domain/types.ts";
import { useText } from "@shared/locale/ui-text.ts";

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-t border-zinc-900 pb-3 pt-1.5">
      <dt className="text-sm text-zinc-600">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function HeritageKeyFacts({ item }: { item: WorldHeritageDetailVm }) {
  const text = useText();

  return (
    <dl className="grid grid-cols-2 content-start gap-x-6 lg:grid-cols-1">
      <Fact label={text.yearInscribed}>
        <span className="text-4xl font-bold leading-none">{item.yearInscribed ?? "—"}</span>
      </Fact>
      <Fact label={text.criteria}>
        <span className="text-2xl">{item.criteria.join(", ") || "—"}</span>
      </Fact>
      <Fact label={text.category}>
        <span className="text-lg">{text.categoryLabels[item.category] ?? "—"}</span>
      </Fact>
      <Fact label={text.country}>
        <span className="block text-lg leading-snug">{item.country || "—"}</span>
        <span className="block text-sm text-zinc-600">{text.regionLabels[item.region]}</span>
      </Fact>
      {item.isEndangered && (
        <Fact label={text.endangered}>
          <span className="text-lg font-bold text-red-700">{text.yes}</span>
        </Fact>
      )}
    </dl>
  );
}
