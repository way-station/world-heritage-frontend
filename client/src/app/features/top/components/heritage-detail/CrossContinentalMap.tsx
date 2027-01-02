import { statePartyLabels } from "@features/constants/state-party-labels.ts";
import { useLocale } from "@shared/locale/LocaleHooks.ts";
import { useText } from "@shared/locale/ui-text.ts";
import { project } from "./map-projection.ts";
import worldLand from "./world-land.json";

const LAND: Record<string, { name: string; path: string }> = worldLand;

const TOP_LEFT = project(76, -180);
const BOTTOM_RIGHT = project(-56, 180);
const WIDTH = BOTTOM_RIGHT.x - TOP_LEFT.x;
const HEIGHT = BOTTOM_RIGHT.y - TOP_LEFT.y;

// The API has no coordinates for each component of a serial site, so the countries are marked.
export default function CrossContinentalMap({
  statePartyCodes,
  siteName,
}: {
  statePartyCodes: readonly string[];
  siteName: string;
}) {
  const text = useText();
  const { locale } = useLocale();

  const countryNames = statePartyCodes.map(
    (code) => (locale === "ja" ? statePartyLabels[code] : LAND[code]?.name) ?? code,
  );

  return (
    <figure className="max-w-4xl">
      <svg
        role="img"
        aria-label={`${text.worldMap}: ${siteName}`}
        viewBox={`${TOP_LEFT.x} ${TOP_LEFT.y} ${WIDTH} ${HEIGHT}`}
        className="block w-full bg-[#eef1f2]"
      >
        {Object.entries(LAND).map(([code, { path }]) => (
          <path
            key={code}
            d={path}
            className={statePartyCodes.includes(code) ? "fill-zinc-900" : "fill-[#b9bfc1]"}
          />
        ))}
      </svg>
      <figcaption className="mt-3">
        <span className="text-sm text-zinc-600">{text.registeredCountries}</span>
        <ul className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-lg">
          {countryNames.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}
