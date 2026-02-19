"use client";

import React from "react";

type Option = { value: string; label: string };

export default function MultiSelect({
  options,
  value,
  onChange,
}: {
  options: Option[];
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const set = new Set(value);

  function toggle(v: string) {
    const next = new Set(set);
    if (next.has(v)) next.delete(v);
    else next.add(v);
    onChange(Array.from(next));
  }

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const active = set.has(opt.value);
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => toggle(opt.value)}
            className={
              "px-3 py-1 rounded-full border text-sm transition " +
              (active
                ? "bg-gray-900 text-white border-gray-900"
                : "bg-white text-gray-800 hover:bg-gray-50")
            }
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
