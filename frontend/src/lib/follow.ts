import { backendFetch } from "./api";

export type FollowCounts = {
  followers: number;
  following: number;
};

export type FollowUser = {
  id: number;
  username: string;
};

export type FollowStatus = {
  isFollowing: boolean;
  hasPendingRequest: boolean;
};

export type FollowRequestsResponse = {
  requests: FollowUser[];
  count: number;
};

export async function followUser(username: string): Promise<void> {
  const res = await backendFetch(`/api/follow/${username}`, {
    method: "POST",
  });
  if (!res.ok) throw new Error(await res.text());
}

export async function unfollowUser(username: string): Promise<void> {
  const res = await backendFetch(`/api/follow/${username}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error(await res.text());
}

export async function getFollowStatus(username: string): Promise<FollowStatus> {
  const res = await backendFetch(`/api/follow/status/${username}`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getUserFollowCounts(username: string): Promise<FollowCounts> {
  const res = await backendFetch(`/api/users/${username}/follow-counts`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getFollowers(
  username: string,
  limit: number = 20,
  offset: number = 0
): Promise<FollowUser[]> {
  const url = `/api/users/${username}/followers?limit=${limit}&offset=${offset}`;
  const res = await backendFetch(url);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getFollowing(
  username: string,
  limit: number = 20,
  offset: number = 0
): Promise<FollowUser[]> {
  const url = `/api/users/${username}/following?limit=${limit}&offset=${offset}`;
  const res = await backendFetch(url);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getFollowRequests(): Promise<FollowRequestsResponse> {
  const res = await backendFetch("/api/follow/requests");
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function acceptFollowRequest(requesterId: number): Promise<void> {
  const res = await backendFetch(`/api/follow/requests/${requesterId}/accept`, {
    method: "POST",
  });
  if (!res.ok) throw new Error(await res.text());
}

export async function rejectFollowRequest(requesterId: number): Promise<void> {
  const res = await backendFetch(`/api/follow/requests/${requesterId}/reject`, {
    method: "POST",
  });
  if (!res.ok) throw new Error(await res.text());
}