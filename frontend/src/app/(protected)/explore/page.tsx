"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

import MapView from "@/components/map/MapView";
import MultiSelect from "@/components/ui/MultiSelect";
import CityAutocomplete from "@/components/ui/CityAutocomplete";
import { fetchPlacesByCity, type Place } from "@/lib/places";

const CATEGORY_OPTIONS = [
  { value: "tourism.attraction", label: "Attractions" },
  { value: "tourism.sights", label: "Sights" },
  { value: "tourism.attraction.viewpoint", label: "Viewpoints" },
  { value: "leisure.park", label: "Parks" },
  { value: "beach", label: "Beaches" },
  { value: "camping", label: "Camping" },
];

export default function ExplorePage() {
  const [cityInput, setCityInput] = useState("");
  const [activeCity, setActiveCity] = useState("");
  const [categories, setCategories] = useState<string[]>([]);

  const [groupAvg, setGroupAvg] = useState(0);
  const [places, setPlaces] = useState<Place[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [limit] = useState(20);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const handleCitySelect = useCallback((city: string) => {
    const trimmed = city.trim();
    if (!trimmed) {
      setErrorMsg("Please enter a city or state.");
      return;
    }
    setErrorMsg(null);
    setActiveCity(trimmed);
  }, []);

  const resetAndLoad = useCallback(async () => {
    if (!activeCity.trim()) return;

    setErrorMsg(null);
    setLoading(true);
    setOffset(0);
    setHasMore(true);
    setSelectedId(null);
    setPlaces([]);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const resp = await fetchPlacesByCity({
        city: activeCity.trim(),
        categories,
        limit,
        offset: 0,
        signal: controller.signal,
      });

      setGroupAvg(resp.groupAvgRating ?? 0);
      setPlaces(resp.places ?? []);
      setHasMore((resp.places?.length ?? 0) >= limit);

      if (resp.places && resp.places.length > 0) {
        setSelectedId(resp.places[0].id);
      }
    } catch (e: any) {
      if (e?.name === "AbortError") return;
      setErrorMsg(e?.message || "Failed to load places");
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  }, [activeCity, categories, limit]);

  const loadMore = useCallback(async () => {
    if (!activeCity.trim()) return;
    if (loading || !hasMore) return;

    const nextOffset = offset + limit;
    setLoading(true);
    setErrorMsg(null);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const resp = await fetchPlacesByCity({
        city: activeCity.trim(),
        categories,
        limit,
        offset: nextOffset,
        signal: controller.signal,
      });

      const newPlaces = resp.places ?? [];
      setGroupAvg(resp.groupAvgRating ?? groupAvg);

      setPlaces((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        const merged = [...prev];
        for (const p of newPlaces) {
          if (!seen.has(p.id)) merged.push(p);
        }
        return merged;
      });

      setOffset(nextOffset);
      setHasMore(newPlaces.length >= limit);
    } catch (e: any) {
      if (e?.name === "AbortError") return;
      setErrorMsg(e?.message || "Failed to load more places");
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  }, [activeCity, categories, groupAvg, hasMore, limit, loading, offset]);

  useEffect(() => {
    if (!activeCity.trim()) return;
    resetAndLoad();
    return () => abortRef.current?.abort();
  }, [activeCity, categories, resetAndLoad]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { threshold: 0.1 }
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, [loadMore]);

  const selectedPlace = useMemo(
    () => places.find((p) => p.id === selectedId) || null,
    [places, selectedId]
  );

  const onSelectPlace = useCallback((p: Place) => {
    setSelectedId(p.id);
  }, []);

  return (
    <div className="h-[calc(100vh-56px)] w-full p-4">
      <div className="h-full grid grid-cols-12 gap-4">
        {/* LEFT */}
        <div className="col-span-8 h-full flex flex-col gap-3">
          <div className="bg-white border rounded-xl p-4">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                {/* ✅ REPLACED: Use autocomplete component */}
                <CityAutocomplete
                  value={cityInput}
                  onChange={setCityInput}
                  onSelect={handleCitySelect}
                  disabled={loading}
                />
                
                <button
                  className="px-4 py-2 rounded-lg bg-gray-900 text-white whitespace-nowrap"
                  onClick={() => handleCitySelect(cityInput)}
                  disabled={loading}
                >
                  Search
                </button>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold">Categories</div>
                  <button
                    type="button"
                    className="text-sm underline text-gray-700"
                    onClick={() => setCategories([])}
                  >
                    Clear
                  </button>
                </div>

                <MultiSelect
                  options={CATEGORY_OPTIONS}
                  value={categories}
                  onChange={setCategories}
                />

                <div className="text-sm text-gray-700 mt-2">
                  Group average rating:{" "}
                  <span className="font-semibold">{groupAvg.toFixed(1)}</span>
                </div>

                {errorMsg && <div className="text-sm text-red-600">{errorMsg}</div>}
              </div>
            </div>
          </div>

          <div className="flex-1 min-h-0">
            <MapView places={places} selectedId={selectedId} onSelect={onSelectPlace} />
          </div>
        </div>

        {/* RIGHT */}
        <div className="col-span-4 h-full bg-white border rounded-xl overflow-hidden flex flex-col">
          <div className="p-4 border-b">
            <div className="text-lg font-semibold">Places</div>
            <div className="text-sm text-gray-700">
              Showing {places.length} {loading ? "(loading...)" : ""}
            </div>
            {selectedPlace && (
              <div className="mt-2 text-sm text-gray-700">
                Selected: <span className="font-semibold">{selectedPlace.name}</span>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-auto">
            {places.length === 0 && !loading ? (
              <div className="p-4 text-sm text-gray-700">
                {activeCity.trim()
                  ? "No places found. Try a different city or fewer categories."
                  : "Search for a city to see places."}
              </div>
            ) : (
              <ul className="divide-y">
                {places.map((p) => {
                  const active = p.id === selectedId;
                  return (
                    <li key={p.id} className={"p-0 " + (active ? "bg-gray-100" : "")}>
                      <Link
                        href={`/place/${p.id}`}
                        className="block p-4 hover:bg-gray-50"
                        onMouseEnter={() => onSelectPlace(p)}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="font-semibold truncate">{p.name}</div>
                            <div className="text-xs text-gray-600 truncate">
                              {(p.city || "") + (p.country ? `, ${p.country}` : "")}
                            </div>
                            <div className="text-xs text-gray-600 mt-1 line-clamp-2">
                              {p.categories || ""}
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <div className="text-sm font-semibold">
                              {p.avgRating?.toFixed?.(1) ?? "0.0"}
                            </div>
                            <div className="text-xs text-gray-600">
                              {p.ratingCount ?? 0} ratings
                            </div>
                          </div>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}

            <div ref={sentinelRef} className="h-10" />
            <div className="p-4 text-sm text-gray-600">
              {!hasMore && places.length > 0 ? "End of list." : ""}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}