"use client";
import { TileLayer } from "react-leaflet";

export function MaporaTiles(): React.JSX.Element {
  return (
    <TileLayer
      className="harkai-basemap"
      updateWhenIdle={false}
      updateWhenZooming={false}
      updateInterval={80}
      keepBuffer={4}
      maxNativeZoom={19}
      maxZoom={19}
      url="https://api.harkai.lat/v1/geo/tiles/{z}/{x}/{y}.png"
      attribution='Mapora · &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    />
  );
}
