"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { searchUsers, type UserResult } from "@/lib/users";
import { followUser, unfollowUser } from "@/lib/follow";
import { getFeed, type FeedReview } from "@/lib/feed";
import toast from "react-hot-toast";

export default function CommunityPage() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<UserResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [followingMap, setFollowingMap] = useState<Record<number, boolean>>({});

  // Feed state
  const [feed, setFeed] = useState<FeedReview[]>([]);
  const [feedLoading, setFeedLoading] = useState(true);

  const canSearch = useMemo(() => q.trim().length > 0, [q]);

  useEffect(() => {
    loadFeed();
  }, []);

  async function loadFeed() {
    try {
      setFeedLoading(true);
      const data = await getFeed(20);
      setFeed(data.reviews);
    } catch (e: any) {
      console.error("Failed to load feed:", e);
    } finally {
      setFeedLoading(false);
    }
  }

  async function runSearch() {
    const query = q.trim();
    if (!query) return;

    setLoading(true);
    setErr(null);
    setSearched(true);

    try {
      const data = await searchUsers(query);
      setResults(data);
    } catch (e: any) {
      setErr(e?.message ?? "Search failed");
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleFollow(username: string, userId: number) {
    try {
      await followUser(username);
      setFollowingMap((prev) => ({ ...prev, [userId]: true }));
      toast.success(`Followed ${username}`);
      loadFeed();
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to follow");
    }
  }

  async function handleUnfollow(username: string, userId: number) {
    try {
      await unfollowUser(username);
      setFollowingMap((prev) => ({ ...prev, [userId]: false }));
      toast.success(`Unfollowed ${username}`);
      loadFeed();
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to unfollow");
    }
  }

  useEffect(() => {
    if (q.trim().length === 0) {
      setResults([]);
      setSearched(false);
      setErr(null);
    }
  }, [q]);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-neutral-900">Community</h1>
      <p className="mt-1 text-sm text-neutral-600">
        Discover users and see reviews from people you follow.
      </p>

      {/* Search Section */}
      <div className="mt-6 rounded-2xl border bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <input
            className="w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-neutral-400"
            placeholder="Search username (e.g. eddie)"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") runSearch();
            }}
          />
          <button
            onClick={runSearch}
            disabled={!canSearch || loading}
            className="rounded-xl bg-neutral-900 px-4 py-2 text-sm text-white hover:bg-neutral-800 disabled:opacity-60"
          >
            {loading ? "Searching…" : "Search"}
          </button>
        </div>

        {err && (
          <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {err}
          </div>
        )}

        <div className="mt-4">
          {searched && results.length === 0 && !loading ? (
            <div className="text-sm text-neutral-600">No user found.</div>
          ) : null}

          {results.length > 0 && (
            <ul className="divide-y rounded-xl border">
              {results.map((u) => (
                <li key={u.id} className="flex items-center justify-between p-3 hover:bg-neutral-50">
                  <Link href={`/user/${u.username}`} className="flex-1 min-w-0 py-1">
                    <div className="text-sm font-medium text-neutral-900 hover:underline">
                      {u.username}
                    </div>
                    
                  </Link>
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
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Following Feed */}
      <div className="mt-6 rounded-2xl border bg-white p-4 shadow-sm">
        <div className="text-lg font-semibold text-neutral-900">Following Feed</div>
        <p className="mt-1 text-sm text-neutral-600">
          Recent reviews from people you follow
        </p>

        {feedLoading ? (
          <div className="mt-4 text-center text-sm text-neutral-600">
            Loading feed...
          </div>
        ) : feed.length === 0 ? (
          <div className="mt-4 rounded-xl border bg-neutral-50 p-8 text-center">
            <p className="text-sm text-neutral-600">
              No reviews yet. Follow users to see their reviews here!
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {feed.map((review) => (
              <div
                key={review.id}
                className="block rounded-xl border bg-white p-4 hover:bg-neutral-50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/user/${review.username}`}
                        className="text-sm font-semibold text-neutral-900 hover:underline"
                      >
                        @{review.username}
                      </Link>
                      <span className="text-sm text-neutral-500">•</span>
                      <div className="flex items-center gap-1">
                        <span className="text-sm font-medium text-yellow-600">
                          {review.rating}
                        </span>
                        <svg className="h-4 w-4 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      </div>
                    </div>
                    {review.text && (
                      <p className="mt-2 text-sm text-neutral-700 line-clamp-2">
                        {review.text}
                      </p>
                    )}
                    <div className="mt-2 flex items-center gap-2">
                      <p className="text-xs text-neutral-500">
                        {new Date(review.createdAt).toLocaleDateString()} at{" "}
                        {new Date(review.createdAt).toLocaleTimeString()}
                      </p>
                      <Link
                        href={`/place/${review.placeId}`}
                        className="text-xs text-neutral-600 hover:text-neutral-900 hover:underline"
                      >
                        View place →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}