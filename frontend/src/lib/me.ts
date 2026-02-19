// src/lib/me.ts
import { backendFetch } from "./api";

export type CurrentUser = {
  id: number;
  name: string;
  email: string;
  username: string;
  bio: string;
  isPrivate: boolean;
  profileImageKey: string;
  profileImageUrl: string;
};

export type FollowCounts = {
  followers: number;
  following: number;
};

/**
 * Get current user's profile information
 */
export async function getMe(): Promise<CurrentUser> {
  const res = await backendFetch("/api/profile/me");
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

/**
 * Get current user's follower/following counts
 */
export async function getMyFollowCounts(): Promise<FollowCounts> {
  const res = await backendFetch("/api/me/follow-counts");
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}