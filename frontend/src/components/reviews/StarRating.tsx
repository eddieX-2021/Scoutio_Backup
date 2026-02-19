"use client";

import React from "react";

export default function StarRating({
  value,
  onChange,
  size = "md",
  readOnly = false,
}: {
  value: number;
  onChange?: (v: number) => void;
  size?: "sm" | "md";
  readOnly?: boolean;
}) {
  const stars = [1, 2, 3, 4, 5];
  const cls =
    size === "sm" ? "h-4 w-4" : "h-5 w-5";

  return (
    <div className="flex items-center gap-1">
      {stars.map((s) => {
        const filled = s <= value;
        return (
          <button
            key={s}
            type="button"
            disabled={readOnly}
            onClick={() => onChange?.(s)}
            className={`rounded p-0.5 ${
              readOnly ? "cursor-default" : "hover:bg-neutral-100"
            }`}
            aria-label={`${s} star`}
          >
            <svg
              className={cls}
              viewBox="0 0 24 24"
              fill={filled ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M12 17.3l-6.18 3.25 1.18-6.9L1.99 8.98l6.92-1L12 1.7l3.09 6.28 6.92 1-5.01 4.67 1.18 6.9z" />
            </svg>
          </button>
        );
      })}
    </div>
  );
}
