"use client";

import React, { useEffect, useMemo, useRef } from "react";
import mapboxgl from "mapbox-gl";
import type { Place } from "@/lib/places";

type Props = {
  places: Place[];
  selectedId: string | null;
  onSelect: (place: Place) => void;
};

function computeBounds(places: Place[]) {
  if (places.length === 0) return null;

  let minLon = places[0].lon;
  let maxLon = places[0].lon;
  let minLat = places[0].lat;
  let maxLat = places[0].lat;

  for (const p of places) {
    minLon = Math.min(minLon, p.lon);
    maxLon = Math.max(maxLon, p.lon);
    minLat = Math.min(minLat, p.lat);
    maxLat = Math.max(maxLat, p.lat);
  }

  return new mapboxgl.LngLatBounds([minLon, minLat], [maxLon, maxLat]);
}

export default function MapView({ places, selectedId, onSelect }: Props) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<Map<string, mapboxgl.Marker>>(new Map());

  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

  useEffect(() => {
    if (!token) {
      // eslint-disable-next-line no-console
      console.warn("NEXT_PUBLIC_MAPBOX_TOKEN is not set");
      return;
    }
    mapboxgl.accessToken = token;

    if (mapRef.current || !mapContainerRef.current) return;

    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [-98.5795, 39.8283], // USA default
      zoom: 3,
    });

    map.addControl(new mapboxgl.NavigationControl(), "top-right");
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current.clear();
    };
  }, [token]);

  // Update markers whenever places change
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Remove old markers
    for (const m of markersRef.current.values()) m.remove();
    markersRef.current.clear();

    // Add markers
    for (const p of places) {
      const el = document.createElement("div");
      el.className =
        "w-3 h-3 rounded-full border border-white shadow-md cursor-pointer";
      el.style.background = p.id === selectedId ? "#111827" : "#2563eb"; // dark vs blue (Tailwind-ish)
      el.title = p.name;

      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat([p.lon, p.lat])
        .addTo(map);

      el.addEventListener("click", () => onSelect(p));
      markersRef.current.set(p.id, marker);
    }

    // Fit bounds if we have enough points
    const bounds = computeBounds(places);
    if (bounds && places.length >= 2) {
      map.fitBounds(bounds, { padding: 60, duration: 700 });
    } else if (places.length === 1) {
      map.flyTo({ center: [places[0].lon, places[0].lat], zoom: 12 });
    }
  }, [places, selectedId, onSelect]);

  // When selected changes, update marker colors + fly
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    for (const [id, marker] of markersRef.current.entries()) {
      const el = marker.getElement();
      el.style.background = id === selectedId ? "#111827" : "#2563eb";
    }

    if (!selectedId) return;
    const p = places.find((x) => x.id === selectedId);
    if (!p) return;

    map.flyTo({ center: [p.lon, p.lat], zoom: Math.max(map.getZoom(), 12), essential: true });
  }, [selectedId, places]);

  return (
    <div className="w-full h-full rounded-xl overflow-hidden border bg-white">
      <div ref={mapContainerRef} className="w-full h-full" />
    </div>
  );
}
