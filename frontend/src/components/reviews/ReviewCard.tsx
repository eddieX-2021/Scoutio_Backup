"use client";

import { useState } from "react";
import type { Review } from "@/lib/reviews";

export default function ReviewCard({
  review,
  currentUserId,
  onEdit,
  onDelete,
}: {
  review: Review;
  currentUserId: number;
  onEdit: (reviewId: string, patch: { rating?: number; text?: string }) => Promise<void>;
  onDelete: (reviewId: string) => Promise<void>;
}) {
  const mine = review.userId === currentUserId;

  const [editing, setEditing] = useState(false);
  const [rating, setRating] = useState(review.rating);
  const [text, setText] = useState(review.text ?? "");

  async function save() {
    await onEdit(review.id, { rating, text });
    setEditing(false);
  }

  return (
    <div className="rounded-2xl border bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-neutral-900">
            User #{review.userId} • {review.rating}/5
          </div>
          <div className="text-xs text-neutral-500">
            {new Date(review.createdAt).toLocaleString()}
          </div>
        </div>

        {mine && (
          <div className="flex items-center gap-2">
            <button
              className="rounded-lg border px-3 py-1.5 text-xs hover:bg-neutral-50"
              onClick={() => setEditing((v) => !v)}
            >
              {editing ? "Cancel" : "Edit"}
            </button>
            <button
              className="rounded-lg border px-3 py-1.5 text-xs hover:bg-neutral-50"
              onClick={() => onDelete(review.id)}
            >
              Delete
            </button>
          </div>
        )}
      </div>

      {editing ? (
        <div className="mt-3 space-y-2">
          <div className="flex items-center gap-2">
            <label className="text-sm text-neutral-700">Rating</label>
            <select
              className="rounded-lg border px-2 py-1 text-sm"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <textarea
            className="w-full rounded-xl border p-3 text-sm outline-none focus:border-neutral-400"
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button
            onClick={save}
            className="rounded-xl bg-neutral-900 px-4 py-2 text-sm text-white hover:bg-neutral-800"
          >
            Save
          </button>
        </div>
      ) : (
        <p className="mt-3 text-sm text-neutral-700 whitespace-pre-wrap">{review.text}</p>
      )}

      {review.mediaUrls && review.mediaUrls.length > 0 && (
        <div className="mt-4 grid grid-cols-3 gap-2">
          {review.mediaUrls.slice(0, 6).map((u) => (
            <a key={u} href={u} target="_blank" rel="noreferrer">
              <img
                src={u}
                alt="review media"
                className="h-28 w-full rounded-xl border object-cover hover:opacity-90"
              />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
