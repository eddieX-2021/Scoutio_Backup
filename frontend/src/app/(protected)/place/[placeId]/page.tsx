"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getPlace } from "@/lib/places";
import type { Place } from "@/lib/places";
import {
  fetchReviews,
  createReview,
  updateReview,
  deleteReview,
  uploadReviewMedia,
  type Review,
} from "@/lib/reviews";
import ReviewComposer from "@/components/reviews/ReviewComposer";
import ReviewCard from "@/components/reviews/ReviewCard";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import HeartButton from "@/components/ui/HeartButton";
type Sort = "recent" | "rating";

export default function PlaceReviewsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();

  // ✅ Safe: params.placeId can be string | string[] | undefined
  const placeId = useMemo(() => {
    const raw = (params as any)?.placeId;
    if (typeof raw === "string") return raw;
    if (Array.isArray(raw) && typeof raw[0] === "string") return raw[0];
    return "";
  }, [params]);

  const [sort, setSort] = useState<Sort>("recent");
  const [groupAvg, setGroupAvg] = useState(0);

  const [reviews, setReviews] = useState<Review[]>([]);
  const [limit] = useState(10);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const [place, setPlace] = useState<Place | null>(null);
  const [placeErr, setPlaceErr] = useState<string | null>(null);

  useEffect(() => {
    if (!placeId) return;

    let alive = true;
    setPlaceErr(null);
    setPlace(null);

    getPlace(placeId)
      .then((p) => alive && setPlace(p))
      .catch((e) => alive && setPlaceErr(e?.message ?? "Failed to load place"));

    return () => {
      alive = false;
    };
  }, [placeId]);

  async function load(reset = false) {
    if (!placeId) return;

    setErr(null);
    setLoading(true);
    try {
      const nextOffset = reset ? 0 : offset;

      const res = await fetchReviews({
        placeId,
        sort,
        limit,
        offset: nextOffset,
      });

      setGroupAvg(res.groupAvgRating);
      setHasMore(res.hasMore);

      if (reset) {
        setReviews(res.reviews);
        setOffset(limit);
      } else {
        setReviews((prev) => [...prev, ...res.reviews]);
        setOffset(nextOffset + limit);
      }
    } catch (e: any) {
      setErr(e?.message ?? "Failed to load reviews");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!placeId) return;

    setReviews([]);
    setOffset(0);
    setHasMore(true);
    load(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placeId, sort]);

  async function onCreate(rating: number, text: string, files: File[]) {
    if (!placeId) {
      toast({
        variant: "destructive",
        title: "Invalid place",
        description: "Missing place id in the URL.",
      });
      return;
    }

    if (!user?.id) {
      toast({
        variant: "destructive",
        title: "Not logged in",
        description: "Please log in to post a review.",
      });
      return;
    }

    const created = await createReview({
      placeId,
      userId: user.id,
      rating,
      text,
    });

    // ✅ handle new return shape
    if (!created.ok) {
      toast({
        variant: "destructive",
        title: "Cannot post review",
        description: created.message,
      });
      return;
    }

    // Upload images after creating review
    if (files.length > 0) {
      try {
        await uploadReviewMedia({
          reviewId: created.review.id,
          userId: user.id,
          files,
        });
      } catch (e: any) {
        toast({
          variant: "destructive",
          title: "Photos upload failed",
          description: e?.message ?? "Your review posted, but photo upload failed.",
        });
      }
    }

    setOffset(0);
    await load(true);
  }

  async function onEdit(reviewId: string, patch: { rating?: number; text?: string }) {
    if (!user?.id) {
      toast({
        variant: "destructive",
        title: "Not logged in",
        description: "Please log in to edit a review.",
      });
      return;
    }

    try {
      const updated = await updateReview({
        reviewId,
        userId: user.id,
        rating: patch.rating,
        text: patch.text,
      });

      setReviews((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      setOffset(0);
      await load(true);
    } catch (e: any) {
      toast({
        variant: "destructive",
        title: "Update failed",
        description: e?.message ?? "Could not update review.",
      });
    }
  }

  async function onDelete(reviewId: string) {
    if (!user?.id) {
      toast({
        variant: "destructive",
        title: "Not logged in",
        description: "Please log in to delete a review.",
      });
      return;
    }

    try {
      await deleteReview({ reviewId, userId: user.id });
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      setOffset(0);
      await load(true);
    } catch (e: any) {
      toast({
        variant: "destructive",
        title: "Delete failed",
        description: e?.message ?? "Could not delete review.",
      });
    }
  }

  if (!placeId) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-6">
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Invalid URL: missing placeId.
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-xs text-neutral-500">
            <button onClick={() => router.push("/explore")} className="hover:underline">
              ← Back to explore
            </button>
          </div>

          <h1 className="mt-1 text-2xl font-semibold text-neutral-900">
            {place?.name ?? "Loading place…"}
          </h1>

          {place && (
            <div className="mt-1 text-sm text-neutral-600">
              {place.city}
              {place.country ? `, ${place.country}` : ""}
            </div>
          )}

          {placeErr && <div className="mt-2 text-sm text-red-600">{placeErr}</div>}

          <div className="mt-2 text-sm text-neutral-600">
            Average rating:{" "}
            <span className="font-medium text-neutral-900">{groupAvg.toFixed(2)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl border bg-white p-2 shadow-sm">
          <button
            onClick={() => setSort("recent")}
            className={`rounded-lg px-3 py-1.5 text-sm ${
              sort === "recent" ? "bg-neutral-900 text-white" : "hover:bg-neutral-50"
            }`}
          >
            Recent
          </button>
          <button
            onClick={() => setSort("rating")}
            className={`rounded-lg px-3 py-1.5 text-sm ${
              sort === "rating" ? "bg-neutral-900 text-white" : "hover:bg-neutral-50"
            }`}
          >
            Top rated
          </button>
        </div>
        <HeartButton placeId={placeId} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_420px]">
        <div className="space-y-4">
          <ReviewComposer
            placeId={placeId}
            userId={user?.id ?? -1}
            onCreated={() => load(true)}
          />

          {err && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {err}
            </div>
          )}

          <div className="space-y-4">
            {reviews.map((r) => (
              <ReviewCard
                key={r.id}
                review={r}
                currentUserId={user?.id ?? -1}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>

          <div className="flex justify-center py-4">
            {hasMore ? (
              <button
                onClick={() => load(false)}
                disabled={loading}
                className="rounded-xl border bg-white px-4 py-2 text-sm hover:bg-neutral-50 disabled:opacity-60"
              >
                {loading ? "Loading…" : "Load more"}
              </button>
            ) : (
              <div className="text-xs text-neutral-500">No more reviews.</div>
            )}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border bg-white p-4 shadow-sm">
            <div className="text-sm font-medium text-neutral-900">Performance</div>
            <div className="mt-2 text-sm text-neutral-600 leading-relaxed">
              Reviews are paginated so this page stays fast even when a place has tons of reviews.
              Images are loaded as URLs from S3 per review.
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
