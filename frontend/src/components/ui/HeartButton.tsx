"use client";

import React, { useEffect, useState } from "react";
import { isHearted, toggleBucket } from "@/lib/bucketlist";

type Props = {
  placeId: string;
  className?: string;
  onChanged?: (hearted: boolean) => void;
};

export default function HeartButton({ placeId, className, onChanged }: Props) {
  const [hearted, setHearted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const v = await isHearted(placeId);
        if (mounted) setHearted(v);
      } catch {
        // ignore silently; user might not be logged in etc
      }
    })();
    return () => {
      mounted = false;
    };
  }, [placeId]);

  async function onToggle() {
    if (loading) return;

    setLoading(true);
    const prev = hearted;

    // ✅ optimistic
    setHearted(!prev);

    try {
      const resp = await toggleBucket(placeId);
      setHearted(resp.hearted);
      onChanged?.(resp.hearted);
    } catch (e) {
      // rollback
      setHearted(prev);
      alert("Could not update bucketlist. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={loading}
      className={
        "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition " +
        (hearted
          ? "bg-black text-white border-black"
          : "bg-white text-gray-900 border-gray-300 hover:bg-gray-50") +
        " " +
        (className ?? "")
      }
      aria-pressed={hearted}
      aria-label={hearted ? "Remove from bucketlist" : "Add to bucketlist"}
      title={hearted ? "Remove from bucketlist" : "Add to bucketlist"}
    >
      <span className="text-base">{hearted ? "♥" : "♡"}</span>
      <span>{hearted ? "Saved" : "Save"}</span>
    </button>
  );
}
