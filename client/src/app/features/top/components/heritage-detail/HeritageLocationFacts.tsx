import type { WorldHeritageDetailVm } from "../../../../../domain/types.ts";
import { useText } from "@shared/locale/ui-text.ts";

const formatLatitude = (lat: number): string =>
  `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? "N" : "S"}`;

const formatLongitude = (lng: number): string =>
  `${Math.abs(lng).toFixed(4)}° ${lng >= 0 ? "E" : "W"}`;

export function HeritageLocationFacts({
  item,
  showCoordinates,
}: {
  item: WorldHeritageDetailVm;
  showCoordinates: boolean;
}) {
  const text = useText();
  const facts = [
    ...(showCoordinates
      ? [
          { label: text.latitude, value: formatLatitude(item.latitude!) },
          { label: text.longitude, value: formatLongitude(item.longitude!) },
        ]
      : []),
    { label: text.propertyArea, value: item.areaText },
    { label: text.bufferZone, value: item.bufferText },
  ];

  return (
    <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4">
      {facts.map(({ label, value }) => (
        <div key={label} className="border-t border-zinc-900 pt-1.5">
          <dt className="text-sm text-zinc-600">{label}</dt>
          <dd className="text-lg">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
