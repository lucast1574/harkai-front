"use client";
import { useEffect, useState } from "react";
import { Pane, Polyline, useMap, useMapEvents } from "react-leaflet";
import { api } from "@/lib/api";
import type { Point } from "@/lib/location";
import { useUserLocation } from "@/lib/use-area";

type Route = {
  geometry: { coordinates: [number, number][] };
  distanceMeters: number;
  durationSeconds: number;
};

export function WalkingRoute({ selected }: { selected?: Point }) {
  const map = useMap();
  useEffect(() => {
    // Keep destination cards outside the pane that moves with the streets.
    if (!map.getPane("routeCard"))
      map.createPane("routeCard", map.getContainer());
  }, [map]);
  const origin = useUserLocation();
  const [popup, setPopup] = useState<Point>();
  useMapEvents({
    popupopen({ popup }) {
      const position = popup.getLatLng();
      if (position && popup.options.className?.includes("route-target"))
        setPopup({ latitude: position.lat, longitude: position.lng });
    },
    popupclose() {
      setPopup(undefined);
    },
  });
  const target = popup ?? selected;
  if (!target) return null;
  if (!origin || origin.accuracy > 250)
    return (
      <output className="walking-summary">
        Usa tu ubicación precisa para ver la ruta
      </output>
    );
  const body = JSON.stringify({
    locations: [origin, target].map(({ latitude, longitude }) => ({
      latitude,
      longitude,
    })),
  });
  return <Path key={body} body={body} />;
}

function Path({ body }: { body: string }) {
  const map = useMap();
  const [result, setResult] = useState<{
    points: [number, number][];
    label: string;
  }>();
  useEffect(() => {
    const previousBounds = map.options.maxBounds;
    const previousZoom = map.getMinZoom();
    const controller = new AbortController();
    const { signal } = controller;
    api<Route>("geo/walk", { method: "POST", body, signal })
      .then(({ geometry, distanceMeters, durationSeconds }) => {
        if (signal.aborted) return;
        const points = geometry.coordinates.map<[number, number]>(
          ([lng, lat]) => [lat, lng],
        );
        const length =
          distanceMeters < 1000
            ? `${Math.round(distanceMeters)} m`
            : `${(distanceMeters / 1000).toFixed(1)} km`;
        setResult({
          points,
          label: `${length} · ${Math.max(1, Math.ceil(durationSeconds / 60))} min a pie`,
        });
        map.setMinZoom(2);
        map.setMaxBounds([
          [-85, -180],
          [85, 180],
        ]);
        const container = map.getContainer();
        const preview =
          container.querySelector(".route-target") ??
          container.closest(".map-stage")?.querySelector(".map-preview");
        const bottom = preview
          ? container.getBoundingClientRect().bottom -
            preview.getBoundingClientRect().top +
            32
          : 88;
        map.stop().fitBounds(points, {
          paddingTopLeft: [48, preview ? 130 : 88],
          paddingBottomRight: [
            48,
            Math.min(bottom, container.clientHeight * 0.55),
          ],
          maxZoom: 17,
          animate: false,
        });
      })
      .catch(() => {
        if (!signal.aborted)
          setResult({ points: [], label: "Ruta a pie no disponible" });
      });
    return () => {
      controller.abort();
      if (!map.getPane("mapPane")) return;
      map.setMinZoom(previousZoom);
      if (previousBounds) map.setMaxBounds(previousBounds);
    };
  }, [body, map]);
  return (
    <>
      {result?.points.length ? (
        <Pane
          name="walking-route"
          style={{ zIndex: 450, pointerEvents: "none" }}
        >
          <Polyline
            positions={result.points}
            interactive={false}
            pathOptions={{ color: "var(--walk-edge)", weight: 9 }}
          />
          <Polyline
            positions={result.points}
            interactive={false}
            pathOptions={{ color: "var(--walk-line)", weight: 6 }}
          />
          <Polyline
            positions={result.points}
            interactive={false}
            pathOptions={{
              color: "var(--walk-dot)",
              weight: 2.5,
              dashArray: "0 18",
              lineCap: "round",
            }}
          />
        </Pane>
      ) : null}
      <output className="walking-summary">
        {result?.label ?? "Calculando ruta…"}
      </output>
    </>
  );
}
