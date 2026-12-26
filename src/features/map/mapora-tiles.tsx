"use client";
import type { TileErrorEvent } from "leaflet";
import { TileLayer } from "react-leaflet";

function retryTile({ tile }: TileErrorEvent) {
  if (!(tile instanceof HTMLImageElement)) return;
  const attempt = Number(tile.dataset.retry ?? 0);
  if (attempt >= 2) return;
  const url = tile.src;
  tile.dataset.retry = String(attempt + 1);
  window.setTimeout(
    () => {
      if (tile.isConnected && tile.src === url && !tile.naturalWidth)
        tile.src = url;
    },
    400 * (attempt + 1),
  );
}

const tiles = {
  className: "harkai-basemap",
  updateWhenIdle: false,
  updateWhenZooming: false,
  updateInterval: 80,
  keepBuffer: 4,
  maxZoom: 19,
  url: "https://api.harkai.lat/v1/geo/tiles/{z}/{x}/{y}.png",
  eventHandlers: { tileerror: retryTile },
};

export function MaporaTiles(): React.JSX.Element {
  return (
    <>
      {/* Keep the district visible while new street detail loads. */}
      <TileLayer
        {...tiles}
        maxNativeZoom={12}
        zIndex={1}
        attribution='Mapora · &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      <TileLayer {...tiles} minZoom={13} zIndex={2} />
    </>
  );
}
