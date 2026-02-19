// src/lib/feed.ts
import { backendFetch } from "./api";

export type FeedReview = {
  id: string;
  placeId: string;
  rating: number;
  text: string | null;
  createdAt: string;
  userId: number;
  username: string;
};

export type FeedResponse = {
  reviews: FeedReview[];
  hasMore: boolean;
};

/**
 * Get feed of reviews from people the user follows
 */
export async function getFeed(limit: number = 20): Promise<FeedResponse> {
  const res = await backendFetch(`/api/feed?limit=${limit}`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}