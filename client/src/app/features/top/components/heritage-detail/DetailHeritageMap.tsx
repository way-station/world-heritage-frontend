import { MapContainer, TileLayer, Marker } from "react-leaflet";
import { divIcon } from "leaflet";
import "leaflet/dist/leaflet.css";
import { MAP_TILES } from "@features/constants/map-tiles.ts";
import { hasCoordinates } from "./coordinates.ts";

const DETAIL_ZOOM = 10;

const siteIcon = divIcon({
  className: "",
  html: `<div class="h-[18px] w-[18px] rounded-full border-[3px] border-white bg-zinc-900 shadow-md"></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

export function DetailHeritageMap({
  latitude,
  longitude,
}: {
  latitude: number | null;
  longitude: number | null;
}) {
  if (!hasCoordinates(latitude, longitude)) {
    return null;
  }

  const centre: [number, number] = [latitude as number, longitude as number];

  // `isolate` keeps Leaflet's own z-indexes from covering the sticky page header.
  return (
    <div className="isolate h-[300px] md:h-[420px]">
      <MapContainer
        // Leaflet reads the centre only once, so a new site needs a new map.
        key={centre.join(",")}
        center={centre}
        zoom={DETAIL_ZOOM}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={false}
        zoomControl={true}
      >
        <TileLayer url={MAP_TILES.url} attribution={MAP_TILES.attribution} />
        <Marker position={centre} icon={siteIcon} />
      </MapContainer>
    </div>
  );
}
