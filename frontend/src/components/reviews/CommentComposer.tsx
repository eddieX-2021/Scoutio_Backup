"use client";

import React, { useState } from "react";

export default function CommentComposer({
  placeholder = "Write a comment…",
  submitLabel = "Comment",
  onSubmit,
  onCancel,
  autoFocus,
}: {
  placeholder?: string;
  submitLabel?: string;
  onSubmit: (text: string) => Promise<void>;
  onCancel?: () => void;
  autoFocus?: boolean;
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function handle() {
    const v = text.trim();
    if (!v) return;
    setErr(null);
    setBusy(true);
    try {
      await onSubmit(v);
      setText("");
      onCancel?.();
    } catch (e: any) {
      setErr(e?.message ?? "Failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-2">
      <textarea
        className="w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-neutral-900/10"
        rows={2}
        placeholder={placeholder}
        value={text}
        onChange={(e) => setText(e.target.value)}
        autoFocus={autoFocus}
        disabled={busy}
      />
      {err && <div className="mt-1 text-xs text-red-600">{err}</div>}
      <div className="mt-2 flex items-center justify-end gap-2">
        {onCancel && (
          <button
            onClick={onCancel}
            className="rounded-xl border px-3 py-1.5 text-sm hover:bg-neutral-50"
            disabled={busy}
          >
            Cancel
          </button>
        )}
        <button
          onClick={handle}
          className="rounded-xl bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
          disabled={busy}
        >
          {busy ? "Saving..." : submitLabel}
        </button>
      </div>
    </div>
  );
}
