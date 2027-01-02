import type { StudyRegion } from "../../../domain/types.ts";

// ISO 3166-1 alpha-3 country codes by region. Russia lies in both Europe and Asia.
const CODES_BY_REGION: Record<StudyRegion, string> = {
  Africa:
    "AGO BDI BEN BFA BWA CAF CIV CMR COD COG COM CPV DJI DZA EGY ERI ETH GAB GHA GIN GMB GNB GNQ KEN LBR LBY LSO MAR MDG MLI MOZ MRT MUS MWI NAM NER NGA RWA SDN SEN SLE SOM SSD STP SWZ SYC TCD TGO TUN TZA UGA ZAF ZMB ZWE",
  Asia: "AFG ARE ARM AZE BGD BHR BRN BTN CHN CYP GEO IDN IND IRN IRQ ISR JOR JPN KAZ KGZ KHM KOR KWT LAO LBN LKA MDV MMR MNG MYS NPL OMN PAK PHL PRK PSE QAT RUS SAU SGP SYR THA TJK TKM TLS TUR UZB VNM YEM",
  Europe:
    "ALB AND AUT BEL BGR BIH BLR CHE CZE DEU DNK ESP EST FIN FRA GBR GRC HRV HUN IRL ISL ITA LIE LTU LUX LVA MCO MDA MKD MLT MNE NLD NOR POL PRT ROU RUS SMR SRB SVK SVN SWE UKR VAT XKX",
  "North America":
    "ATG BHS BLZ BRB CAN CRI CUB DMA DOM GRD GTM HND HTI JAM KNA LCA MEX NIC PAN SLV TTO USA VCT",
  "South America": "ARG BOL BRA CHL COL ECU GUY PER PRY SUR URY VEN",
  Oceania: "AUS COK FJI FSM KIR MHL NIU NRU NZL PLW PNG SLB TON TUV VUT WSM",
};

const regionsOf = (code: string): StudyRegion[] =>
  (Object.keys(CODES_BY_REGION) as StudyRegion[]).filter((region) =>
    CODES_BY_REGION[region].split(" ").includes(code),
  );

// True when no single region contains every state party. Unknown codes are ignored.
export const isCrossContinental = (statePartyCodes: readonly string[]): boolean => {
  const regions = statePartyCodes.map(regionsOf).filter((found) => found.length > 0);
  if (regions.length === 0) return false;
  return !regions[0].some((region) => regions.every((found) => found.includes(region)));
};
