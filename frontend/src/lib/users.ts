// src/lib/users.ts
import { backendFetch } from "./api";

export type UserResult = {
  id: number;
  username: string;
};

export type UserProfile = {
  id: number;
  username: string;
  bio: string;
  isPrivate: boolean;
  profileImageUrl: string;
  followersCount: number;
  followingCount: number;
  isOwnProfile: boolean;
  isFollowing: boolean;
  canViewBucketLists: boolean;
};

/**
 * Search users by username
 */
export async function searchUsers(query: string): Promise<UserResult[]> {
  const res = await backendFetch(`/api/users/search?q=${encodeURIComponent(query)}`);
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(errorText || "Failed to search users");
  }
  const data = await res.json();
  // Backend returns array directly: [{"id":1,"username":"eddiexiao"}]
  return Array.isArray(data) ? data : [];
}

/**
 * Get user profile by username
 */
export async function getUserProfile(username: string): Promise<UserProfile> {
  const res = await backendFetch(`/api/users/${username}`);
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(errorText || "Failed to load profile");
  }
  return res.json();
}