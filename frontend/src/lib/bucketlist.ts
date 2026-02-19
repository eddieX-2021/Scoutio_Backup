import { backendFetch } from "./api";

export type BucketToggleResponse = {
  hearted: boolean;
  total: number;
};

export type BucketListItem = {
  id: string;
  placeId: string;
  placeName: string;
  city: string | null;
  country: string | null;
  heartedAt: string; // ISO string
};

export type BucketListResponse = {
  items: BucketListItem[];
  total: number;
  page: number;
  size: number;
  hasMore: boolean;
};


export async function toggleBucket(placeId: string): Promise<BucketToggleResponse> {
  const res = await backendFetch(`/api/bucketlist/places/${placeId}/toggle`, {
    method: "POST",
  });

  if (!res.ok) throw new Error(await res.text());
  return (await res.json()) as BucketToggleResponse;
}

/**
 * Check if the current user hearted a place.
 * GET /api/bucketlist/places/{placeId}
 */
export async function isHearted(placeId: string): Promise<boolean> {
  const res = await backendFetch(`/api/bucketlist/places/${placeId}`, {
    method: "GET",
  });

  if (!res.ok) throw new Error(await res.text());
  return (await res.json()) as boolean;
}

/**
 * List current user's bucketlist (newest first).
 * GET /api/bucketlist?page=&size=
 */
export async function listBucketlist(params?: {
  page?: number;
  size?: number;
}): Promise<BucketListResponse> {
  const page = params?.page ?? 0;
  const size = params?.size ?? 50;

  const qs = new URLSearchParams({
    page: String(page),
    size: String(size),
  });

  const res = await backendFetch(`/api/bucketlist?${qs.toString()}`, {
    method: "GET",
  });

  if (!res.ok) throw new Error(await res.text());
  return (await res.json()) as BucketListResponse;
}
