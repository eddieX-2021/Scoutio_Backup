"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getFollowers, type FollowUser } from "@/lib/follow";
import Link from "next/link";

export default function FollowersPage() {
  const params = useParams();
  const username = params?.username as string;

  const [followers, setFollowers] = useState<FollowUser[]>([]);
  const [filteredFollowers, setFilteredFollowers] = useState<FollowUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"time" | "alpha">("time");

  useEffect(() => {
    loadFollowers();
  }, [username]);

  useEffect(() => {
    filterAndSort();
  }, [followers, searchQuery, sortBy]);

  const loadFollowers = async () => {
    try {
      setLoading(true);
      const data = await getFollowers(username, 100, 0);
      setFollowers(data);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load followers");
    } finally {
      setLoading(false);
    }
  };

  const filterAndSort = () => {
    let result = [...followers];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter((user) =>
        user.username.toLowerCase().includes(query)
      );
    }

    if (sortBy === "alpha") {
      result.sort((a, b) => a.username.localeCompare(b.username));
    }

    setFilteredFollowers(result);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <div className="text-center text-neutral-600">Loading followers...</div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6">
        <Link
          href={`/user/${username}`}
          className="text-sm text-neutral-600 hover:text-neutral-900"
        >
          ← Back to Profile
        </Link>
      </div>

      <h1 className="text-2xl font-semibold text-neutral-900">
        Followers of @{username}
      </h1>
      <p className="mt-1 text-sm text-neutral-600">
        {followers.length} {followers.length === 1 ? "follower" : "followers"}
      </p>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Search and Sort */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="text"
          placeholder="Search followers..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full rounded-lg border border-neutral-300 px-4 py-2 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500 sm:w-64"
        />
        <div className="flex items-center gap-2">
          <span className="text-sm text-neutral-600">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "time" | "alpha")}
            className="rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
          >
            <option value="time">Recent</option>
            <option value="alpha">Alphabetical</option>
          </select>
        </div>
      </div>

      {/* Followers List */}
      <div className="mt-6 space-y-2">
        {filteredFollowers.length === 0 ? (
          <div className="rounded-xl border bg-white p-8 text-center">
            <p className="text-sm text-neutral-600">
              {searchQuery ? "No followers match your search" : "No followers yet"}
            </p>
          </div>
        ) : (
          filteredFollowers.map((user) => (
            <Link
              key={user.id}
              href={`/user/${user.username}`}
              className="flex items-center gap-3 rounded-xl border bg-white p-4 hover:bg-neutral-50 transition-colors"
            >
              <div className="h-12 w-12 rounded-full border bg-gradient-to-br from-neutral-100 to-neutral-200 flex items-center justify-center text-lg font-semibold text-neutral-600">
                {user.username[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-neutral-900">@{user.username}</div>
              </div>
              <svg
                className="h-5 w-5 text-neutral-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}