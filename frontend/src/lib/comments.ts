const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080";

export type Comment = {
  id: string;
  reviewId: string;
  userId: number;
  parentId?: string | null;
  text: string;
  createdAt: string;
  updatedAt?: string | null;
};

export type CommentsResponse = {
  comments: Comment[];
  limit: number;
  offset: number;
  hasMore: boolean;
};

export async function fetchComments(params: {
  reviewId: string;
  limit?: number;
  offset?: number;
}): Promise<CommentsResponse> {
  const { reviewId, limit = 50, offset = 0 } = params;

  const url = new URL(`${API_BASE}/reviews/${reviewId}/comments`);
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("offset", String(offset));

  const res = await fetch(url.toString(), {
    method: "GET",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Fetch comments failed (${res.status}): ${txt}`);
  }
  return res.json();
}

export async function createComment(input: {
  reviewId: string;
  userId: number;
  text: string;
  parentCommentId?: string | null;
}): Promise<Comment> {
  const res = await fetch(`${API_BASE}/reviews/${input.reviewId}/comments`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId: input.userId,
      text: input.text,
      parentCommentId: input.parentCommentId ?? null,
    }),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Create comment failed (${res.status}): ${txt}`);
  }
  return res.json();
}

export async function updateComment(input: {
  commentId: string;
  userId: number;
  text: string;
}): Promise<Comment> {
  const res = await fetch(`${API_BASE}/comments/${input.commentId}`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId: input.userId,
      text: input.text,
    }),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Update comment failed (${res.status}): ${txt}`);
  }
  return res.json();
}

export async function deleteComment(input: {
  commentId: string;
  userId: number;
}): Promise<void> {
  const url = new URL(`${API_BASE}/comments/${input.commentId}`);
  url.searchParams.set("userId", String(input.userId));

  const res = await fetch(url.toString(), {
    method: "DELETE",
    credentials: "include",
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Delete comment failed (${res.status}): ${txt}`);
  }
}
