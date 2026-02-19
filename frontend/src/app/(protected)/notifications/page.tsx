"use client";

import { useEffect, useState } from "react";
import { getFollowRequests, acceptFollowRequest, rejectFollowRequest, type FollowUser } from "@/lib/follow";
import Link from "next/link";
import toast from "react-hot-toast";

export default function FollowRequestsPage() {
  const [requests, setRequests] = useState<FollowUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingIds, setProcessingIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const data = await getFollowRequests();
      setRequests(data.requests);
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to load requests");
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (requesterId: number) => {
    setProcessingIds((prev) => new Set(prev).add(requesterId));
    try {
      await acceptFollowRequest(requesterId);
      setRequests((prev) => prev.filter((r) => r.id !== requesterId));
      toast.success("Request accepted");
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to accept");
    } finally {
      setProcessingIds((prev) => {
        const next = new Set(prev);
        next.delete(requesterId);
        return next;
      });
    }
  };

  const handleReject = async (requesterId: number) => {
    setProcessingIds((prev) => new Set(prev).add(requesterId));
    try {
      await rejectFollowRequest(requesterId);
      setRequests((prev) => prev.filter((r) => r.id !== requesterId));
      toast.success("Request rejected");
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to reject");
    } finally {
      setProcessingIds((prev) => {
        const next = new Set(prev);
        next.delete(requesterId);
        return next;
      });
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <div className="text-center text-neutral-600">Loading requests...</div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-neutral-900">Follow Requests</h1>
      <p className="mt-1 text-sm text-neutral-600">
        Approve or decline requests to follow you
      </p>

      {requests.length === 0 ? (
        <div className="mt-6 rounded-2xl border bg-white p-8 text-center shadow-sm">
          <div className="mx-auto w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center mb-4">
            <svg className="h-8 w-8 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          </div>
          <p className="text-sm text-neutral-600">No pending follow requests</p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {requests.map((user) => {
            const isProcessing = processingIds.has(user.id);
            return (
              <div
                key={user.id}
                className="flex items-center justify-between rounded-xl border bg-white p-4 shadow-sm"
              >
                <Link href={`/user/${user.username}`} className="flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full border bg-gradient-to-br from-neutral-100 to-neutral-200 flex items-center justify-center text-lg font-semibold text-neutral-600">
                      {user.username[0]?.toUpperCase()}
                    </div>
                    <div>
                      <div className="font-medium text-neutral-900 hover:underline">
                        @{user.username}
                      </div>
                      <div className="text-sm text-neutral-600">wants to follow you</div>
                    </div>
                  </div>
                </Link>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleReject(user.id)}
                    disabled={isProcessing}
                    className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => handleAccept(user.id)}
                    disabled={isProcessing}
                    className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
                  >
                    {isProcessing ? "..." : "Accept"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}