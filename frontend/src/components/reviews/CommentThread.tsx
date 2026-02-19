"use client";

import React, { useMemo, useState } from "react";
import type { Comment } from "@/lib/comments";
import CommentComposer from "./CommentComposer";

type Node = Comment & { children: Node[] };

function buildTree(comments: Comment[]): Node[] {
  const map = new Map<string, Node>();
  comments.forEach((c) => map.set(c.id, { ...c, children: [] }));
  const roots: Node[] = [];

  map.forEach((node) => {
    if (node.parentId && map.has(node.parentId)) {
      map.get(node.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  });

  // keep stable
  const sortRec = (arr: Node[]) => {
    arr.sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    arr.forEach((n) => sortRec(n.children));
  };
  sortRec(roots);

  return roots;
}

export default function CommentThread({
  comments,
  currentUserId,
  onReply,
  onEdit,
  onDelete,
}: {
  comments: Comment[];
  currentUserId: number;
  onReply: (parentCommentId: string | null, text: string) => Promise<void>;
  onEdit: (commentId: string, text: string) => Promise<void>;
  onDelete: (commentId: string) => Promise<void>;
}) {
  const tree = useMemo(() => buildTree(comments), [comments]);
  return (
    <div className="mt-3 space-y-3">
      {tree.length === 0 ? (
        <div className="text-xs text-neutral-500">No comments yet.</div>
      ) : (
        tree.map((n) => (
          <CommentNode
            key={n.id}
            node={n}
            depth={0}
            currentUserId={currentUserId}
            onReply={onReply}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))
      )}
    </div>
  );
}

function CommentNode({
  node,
  depth,
  currentUserId,
  onReply,
  onEdit,
  onDelete,
}: {
  node: Node;
  depth: number;
  currentUserId: number;
  onReply: (parentCommentId: string | null, text: string) => Promise<void>;
  onEdit: (commentId: string, text: string) => Promise<void>;
  onDelete: (commentId: string) => Promise<void>;
}) {
  const mine = node.userId === currentUserId;
  const [replying, setReplying] = useState(false);
  const [editing, setEditing] = useState(false);

  return (
    <div
      className="rounded-xl border bg-white p-3"
      style={{ marginLeft: Math.min(depth * 16, 48) }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs text-neutral-500">
            User #{node.userId} •{" "}
            {new Date(node.createdAt).toLocaleString()}
            {node.updatedAt ? " (edited)" : ""}
          </div>
          <div className="mt-1 text-sm text-neutral-900 whitespace-pre-wrap">
            {node.text}
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={() => setReplying((v) => !v)}
            className="rounded-lg border px-2 py-1 hover:bg-neutral-50"
          >
            Reply
          </button>
          {mine && (
            <>
              <button
                onClick={() => setEditing((v) => !v)}
                className="rounded-lg border px-2 py-1 hover:bg-neutral-50"
              >
                Edit
              </button>
              <button
                onClick={() => onDelete(node.id)}
                className="rounded-lg border px-2 py-1 text-red-600 hover:bg-red-50"
              >
                Delete
              </button>
            </>
          )}
        </div>
      </div>

      {editing && (
        <CommentComposer
          placeholder="Edit comment…"
          submitLabel="Save"
          onCancel={() => setEditing(false)}
          onSubmit={(text) => onEdit(node.id, text).then(() => setEditing(false))}
          autoFocus
        />
      )}

      {replying && (
        <CommentComposer
          placeholder="Write a reply…"
          submitLabel="Reply"
          onCancel={() => setReplying(false)}
          onSubmit={(text) => onReply(node.id, text).then(() => setReplying(false))}
          autoFocus
        />
      )}

      {node.children.length > 0 && (
        <div className="mt-3 space-y-3">
          {node.children.map((c) => (
            <CommentNode
              key={c.id}
              node={c}
              depth={depth + 1}
              currentUserId={currentUserId}
              onReply={onReply}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
