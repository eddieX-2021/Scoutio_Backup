import { backendUrl, backendFetch } from "./api";

export type Review = {
  id: string;
  userId: number;
  placeId: string;
  rating: number;
  text?: string | null;
  createdAt: string;
  mediaUrls?: string[];
};

export type ReviewsResponse = {
  groupAvgRating: number;
  reviews: Review[];
  limit: number;
  offset: number;
  hasMore: boolean;
};

// Fetch reviews for a place
export async function fetchReviews(params: {
  placeId: string;
  sort?: "recent" | "rating";
  limit?: number;
  offset?: number;
}): Promise<ReviewsResponse> {
  const { placeId, sort = "recent", limit = 20, offset = 0 } = params;

  const res = await backendFetch(
    `/api/places/${placeId}/reviews?sort=${sort}&limit=${limit}&offset=${offset}`
  );

  if (!res.ok) {
    return Promise.reject(await res.text());
  }

  return res.json();
}
// Create a new review
export async function createReview(input: {
  placeId: string;
  userId: number;
  rating: number;
  text?: string;
}): Promise<
  | { ok: true; review: Review }
  | { ok: false; message: string }
> {
  const res = await backendFetch(
    `/api/places/${input.placeId}/reviews`,
    {
      method: "POST",
      body: JSON.stringify({
        userId: input.userId,
        rating: input.rating,
        text: input.text ?? "",
      }),
    }
  );

  if (!res.ok) {
    return {
      ok: false,
      message: await res.text(),
    };
  }

  return {
    ok: true,
    review: await res.json(),
  };
}

// Update an existing review
export async function updateReview(input: {
  reviewId: string;
  userId: number;
  rating?: number;
  text?: string;
}): Promise<Review> {
  const res = await backendFetch(`/api/reviews/${input.reviewId}`, {
    method: "PUT",
    body: JSON.stringify({
      userId: input.userId,
      rating: input.rating ?? null,
      text: input.text ?? null,
    }),
  });

  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// Delete a review
export async function deleteReview(input: {
  reviewId: string;
  userId: number;
}): Promise<void> {
  const url = `/api/reviews/${input.reviewId}?userId=${input.userId}`;
  const res = await backendFetch(url, { method: "DELETE" });

  if (!res.ok) throw new Error(await res.text());
}

/**
 * Read JWT from storage.
 * IMPORTANT: update these keys to match what your AuthContext/login saves.
 */
function getJwt(): string | null {
  if (typeof window === "undefined") return null;

  // common keys people use — keep the first one that exists
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("jwt") ||
    localStorage.getItem("access_token") ||
    localStorage.getItem("scoutio_token") ||
    sessionStorage.getItem("token") ||
    null
  );
}

// Upload media for a review
export async function uploadReviewMedia(input: {
  reviewId: string;
  userId: number;
  files: File[];
}): Promise<void> {
  if (input.files.length === 0) throw new Error("No files provided");
  if (input.files.length > 6) throw new Error("Maximum 6 images allowed");

  const fd = new FormData();
  input.files.forEach((f) => fd.append("files", f));

  const jwt = getJwt();

  // same URL style you already used (direct backend)
  const url = `${backendUrl}/api/reviews/${input.reviewId}/media?userId=${input.userId}`;

  const res = await fetch(url, {
    method: "POST",
    body: fd,
    // Keep this even if you’re using JWT; it doesn’t hurt.
    credentials: "include",
    // ✅ THIS is what fixes your 403 with JwtAuthFilter + stateless security
    headers: jwt ? { Authorization: `Bearer ${jwt}` } : undefined,
  });

  if (!res.ok) throw new Error(await res.text());
}
