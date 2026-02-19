"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { listBucketlist, type BucketListItem } from "@/lib/bucketlist";

function formatLocation(city?: string | null, country?: string | null) {
  const c = (city ?? "").trim();
  const co = (country ?? "").trim();
  if (c && co) return `${c}, ${co}`;
  return c || co || "—";
}

function timeAgo(iso: string) {
  const t = new Date(iso).getTime();
  const now = Date.now();
  const diff = Math.max(0, now - t);

  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function BucketCard({ item }: { item: BucketListItem }) {
  return (
    <Link
      href={`/place/${item.placeId}`}
      className="block rounded-xl border bg-white p-4 hover:bg-gray-50 transition"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-base font-semibold truncate">{item.placeName}</div>
          <div className="text-sm text-gray-600 mt-1 truncate">
            {formatLocation(item.city, item.country)}
          </div>
        </div>

        <div className="shrink-0 text-right">
          <div className="text-xs text-gray-500">{timeAgo(item.heartedAt)}</div>
          <div className="mt-2 inline-flex items-center gap-1 text-sm">
            <span className="text-black">♥</span>
            <span className="text-gray-700">Saved</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function BucketlistPage() {
  const [items, setItems] = useState<BucketListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const size = 50;

  async function load(p: number, append: boolean) {
    setErrorMsg(null);
    setLoading(true);
    try {
      const resp = await listBucketlist({ page: p, size });
      setHasMore(resp.hasMore);
      setPage(resp.page);
      setItems((prev) => (append ? [...prev, ...resp.items] : resp.items));
    } catch (e: any) {
      setErrorMsg(e?.message ?? "Failed to load bucketlist");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(0, false);
  }, []);

  const total = useMemo(() => items.length, [items]);

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Bucketlist</h1>
          <div className="text-sm text-gray-600 mt-1">
            Your saved places (newest first)
          </div>
        </div>

        <div className="text-sm text-gray-700">
          Total: <span className="font-semibold">{total}</span>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {/* Empty state */}
      {!loading && items.length === 0 && !errorMsg && (
        <div className="rounded-xl border bg-white p-8 text-center">
          <div className="text-lg font-semibold">No saved places yet</div>
          <div className="text-sm text-gray-600 mt-2">
            Go to a place page and tap “Save” to add it here.
          </div>
          <div className="mt-4">
            <Link
              href="/explore"
              className="inline-flex items-center rounded-lg bg-black text-white px-4 py-2 text-sm hover:bg-gray-800 transition"
            >
              Explore places
            </Link>
          </div>
        </div>
      )}

      {/* Grid */}
      {items.length > 0 && (
        <div className="grid grid-cols-1 gap-3">
          {items.map((it) => (
            <BucketCard key={it.id} item={it} />
          ))}
        </div>
      )}

      {/* Load more */}
      {hasMore && (
        <div className="pt-2">
          <button
            className="w-full rounded-lg border bg-white px-4 py-3 text-sm hover:bg-gray-50 transition disabled:opacity-60"
            onClick={() => load(page + 1, true)}
            disabled={loading}
          >
            {loading ? "Loading..." : "Load more"}
          </button>
        </div>
      )}
    </div>
  );
}
