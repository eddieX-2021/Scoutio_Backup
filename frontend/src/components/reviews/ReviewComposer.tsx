"use client";

import { useMemo, useState } from "react";
import { createReview, uploadReviewMedia } from "@/lib/reviews";
import { useToast } from "@/components/ui/use-toast";

export default function ReviewComposer({
  placeId,
  userId,
  onCreated,
}: {
  placeId: string;
  userId: number;
  onCreated: () => void;
}) {
  const { toast } = useToast();

  const [rating, setRating] = useState<number>(5);
  const [text, setText] = useState<string>("");

  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const previews = useMemo(
    () => files.map((f) => URL.createObjectURL(f)),
    [files]
  );

  function onPickFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files ?? []);
    if (picked.length === 0) return;

    const all = [...files, ...picked].slice(0, 6); // max 6
    setFiles(all);

    // allow picking same file again
    e.target.value = "";
  }

  function removeFile(idx: number) {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  }

  async function submit() {
    if (submitting) return;

    if (!text.trim()) {
      toast({
        variant: "destructive",
        title: "Missing review text",
        description: "Please write something before submitting.",
      });
      return;
    }

    setSubmitting(true);
    try {
      // 1) create the review
      const created = await createReview({ placeId, userId, rating, text });

      if (!created.ok) {
        toast({
          variant: "destructive",
          title: "Cannot post review",
          description: created.message,
        });
        return;
      }

      // 2) upload images to S3 (through backend) if any
      if (files.length > 0) {
        await uploadReviewMedia({
          reviewId: created.review.id,
          userId,
          files,
        });
      }

      toast({
        title: "Review posted",
        description:
          files.length > 0
            ? "Review posted and photos uploaded!"
            : "Thanks for sharing your experience!",
      });

      setText("");
      setRating(5);
      setFiles([]);
      onCreated();
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Something went wrong",
        description: err?.message ?? "Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-3">
      {/* Rating */}
      <div className="flex items-center gap-3">
        <label className="text-sm font-medium">Rating</label>
        <select
          className="border rounded px-2 py-1"
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
          disabled={submitting}
        >
          {[5, 4, 3, 2, 1].map((r) => (
            <option key={r} value={r}>
              {r} ⭐
            </option>
          ))}
        </select>
      </div>

      {/* Text */}
      <textarea
        className="w-full border rounded p-2"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write your review..."
        rows={4}
        disabled={submitting}
      />

      {/* Upload (S3 via backend) */}
      <div className="flex items-center gap-3">
        <label className="inline-flex items-center px-4 py-2 rounded bg-white border cursor-pointer hover:bg-gray-50">
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={onPickFiles}
            disabled={submitting}
          />
          Upload photos (max 6)
        </label>

        {files.length > 0 && (
          <span className="text-sm text-gray-600">
            {files.length} selected
          </span>
        )}
      </div>

      {/* Previews */}
      {previews.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {previews.map((src, idx) => (
            <div key={src} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt="preview"
                className="h-20 w-20 object-cover rounded border"
              />
              <button
                type="button"
                onClick={() => removeFile(idx)}
                className="absolute -top-2 -right-2 bg-black text-white rounded-full h-6 w-6 text-xs"
                aria-label="Remove"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Submit */}
      <button
        onClick={submit}
        disabled={submitting}
        className={`px-4 py-2 rounded ${
          submitting ? "bg-gray-400" : "bg-black hover:bg-gray-800"
        } text-white`}
      >
        {submitting ? "Submitting..." : "Submit review"}
      </button>
    </div>
  );
}
