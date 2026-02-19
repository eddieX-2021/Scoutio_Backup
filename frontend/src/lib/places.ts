import { backendUrl } from "./api";

export type Place = {
  id: string;
  name: string;
  city?: string | null;
  country?: string | null;
  categories?: string | null;
  lat: number;
  lon: number;
  avgRating: number;
  ratingCount: number;
};

export type PlacesResponse = {
  groupAvgRating: number;
  places: Place[];
};


export async function autocompletePlaces(
  query: string,
  signal?: AbortSignal
): Promise<string[]> {
  if (!query || query.trim().length < 2) {
    return [];
  }

  const url = new URL("/places/autocomplete", backendUrl);
  url.searchParams.set("q", query.trim());
  url.searchParams.set("limit", "5");

  const res = await fetch(url.toString(), {
    method: "GET",
    credentials: "include",
    signal,
  });

  if (!res.ok) {
    console.error("Autocomplete failed:", res.status);
    return [];
  }

  return res.json();
}

// Get a single place by ID
export async function getPlace(placeId: string): Promise<Place> {
  const id = placeId.trim();
  const res = await fetch(`${backendUrl}/places/${id}`, {
    method: "GET",
    credentials: "include",
  });

  if (!res.ok) {
    const t = await res.text();
    throw new Error(t || `Failed to load place (${res.status})`);
  }

  return res.json();
}

// Search places by city
export async function fetchPlacesByCity(params: {
  city: string;
  categories?: string[];
  limit?: number;
  offset?: number;
  signal?: AbortSignal;
}): Promise<PlacesResponse> {
  const { city, categories = [], limit = 20, offset = 0, signal } = params;

  if (!backendUrl) {
    throw new Error(
      "NEXT_PUBLIC_BACKEND_URL is not set. Put it in frontend/.env.local and restart `npm run dev`."
    );
  }

  const url = new URL("/places", backendUrl);
  url.searchParams.set("city", city);
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("offset", String(offset));

  if (categories.length > 0) {
    url.searchParams.set("categories", categories.join(","));
  }

  console.log("[places] GET", url.toString());

  const res = await fetch(url.toString(), {
    method: "GET",
    credentials: "include",
    signal,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Failed to fetch places (${res.status}): ${text}`);
  }

  return res.json();
}

// Search places by bounding box
export async function fetchPlacesByBbox(params: {
  bbox: [number, number, number, number]; // [minLon, minLat, maxLon, maxLat]
  categories?: string[];
  limit?: number;
  offset?: number;
  signal?: AbortSignal;
}): Promise<PlacesResponse> {
  const { bbox, categories = [], limit = 20, offset = 0, signal } = params;

  if (!backendUrl) {
    throw new Error("NEXT_PUBLIC_BACKEND_URL is not set.");
  }

  const url = new URL("/places", backendUrl);
  url.searchParams.set("bbox", bbox.join(","));
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("offset", String(offset));

  if (categories.length > 0) {
    url.searchParams.set("categories", categories.join(","));
  }

  console.log("[places] GET", url.toString());

  const res = await fetch(url.toString(), {
    method: "GET",
    credentials: "include",
    signal,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Failed to fetch places (${res.status}): ${text}`);
  }

  return res.json();
}