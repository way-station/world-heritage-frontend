import type { StudyRegion } from "../../../../../domain/types.ts";
import { useText } from "@shared/locale/ui-text.ts";
import { project } from "./map-projection.ts";
import { getWideArea } from "./wide-area.ts";
// Country outlines by ISO 3166-1 alpha-3 code, from Natural Earth 1:110m (public domain).
import worldLand from "./world-land.json";

const LAND_PATH = Object.values(worldLand)
  .map(({ path }) => path)
  .join("");

export default function WideAreaMap({
  latitude,
  longitude,
  region,
  siteName,
}: {
  latitude: number;
  longitude: number;
  region: StudyRegion;
  siteName: string;
}) {
  const text = useText();
  const { site, bounds } = getWideArea(latitude, longitude, region);
  const topLeft = project(bounds.north, bounds.west);
  const bottomRight = project(bounds.south, bounds.east);
  const { x, y } = project(site.latitude, site.longitude);
  // A line of no length with round caps is a dot whose size does not change with the map scale.
  const dot = `M${x} ${y}h0.001`;

  return (
    <svg
      role="img"
      aria-label={`${text.wideAreaMap}: ${siteName}`}
      viewBox={[topLeft.x, topLeft.y, bottomRight.x - topLeft.x, bottomRight.y - topLeft.y].join(
        " ",
      )}
      className="block h-full w-full bg-[#eef1f2]"
    >
      {/* Repeated so that the land continues across the date line. */}
      {[-360, 0, 360].map((offset) => (
        <path
          key={offset}
          d={LAND_PATH}
          transform={`translate(${offset} 0)`}
          className="fill-[#b9bfc1] stroke-[#b9bfc1] stroke-1 [vector-effect:non-scaling-stroke]"
        />
      ))}
      <path
        d={dot}
        strokeLinecap="round"
        className="stroke-white stroke-[18px] [vector-effect:non-scaling-stroke]"
      />
      <path
        d={dot}
        strokeLinecap="round"
        className="stroke-zinc-900 stroke-[12px] [vector-effect:non-scaling-stroke]"
      />
    </svg>
  );
}
