"use client";
import { TileLayer } from "react-leaflet";

export function MaporaTiles(): React.JSX.Element {
  return (
    <TileLayer
      className="harkai-basemap"
      updateWhenIdle
      maxNativeZoom={19}
      maxZoom={19}
      url="https://api.harkai.lat/v1/geo/tiles/{z}/{x}/{y}"
      attribution='Mapora · &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    />
  );
}
