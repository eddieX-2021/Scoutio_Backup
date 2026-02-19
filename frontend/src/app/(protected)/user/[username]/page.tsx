"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getUserProfile, type UserProfile } from "@/lib/users";
import { followUser, unfollowUser } from "@/lib/follow";
import Link from "next/link";
import toast from "react-hot-toast";

export default function UserProfilePage() {
  const params = useParams();
  const username = params?.username as string;

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadProfile();
  }, [username]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const data = await getUserProfile(username);
      setProfile(data);
      setIsFollowing(data.isFollowing);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const handleFollowToggle = async () => {
    if (!profile) return;
    
    setActionLoading(true);
    try {
      if (isFollowing) {
        await unfollowUser(username);
        setIsFollowing(false);
        toast.success(`Unfollowed @${username}`);
      } else {
        await followUser(username);
        setIsFollowing(true);
        if (profile.isPrivate) {
          toast.success("Follow request sent");
        } else {
          toast.success(`Following @${username}`);
        }
      }
      loadProfile();
    } catch (e: any) {
      toast.error(e?.message ?? "Action failed");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="text-center text-neutral-600">Loading profile...</div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          {error || "Profile not found"}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      {/* Profile Header */}
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="h-20 w-20 flex-shrink-0 rounded-full border bg-gradient-to-br from-neutral-100 to-neutral-200 flex items-center justify-center text-2xl font-semibold text-neutral-600 overflow-hidden">
              {profile.profileImageUrl ? (
                <img
                  src={profile.profileImageUrl}
                  alt={profile.username}
                  className="h-full w-full object-cover"
                />
              ) : (
                profile.username[0]?.toUpperCase()
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-semibold text-neutral-900">
                  @{profile.username}
                </h1>
                {profile.isPrivate && (
                  <div className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-700">
                    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    Private
                  </div>
                )}
              </div>
              {profile.bio && (
                <p className="mt-2 text-sm text-neutral-600 max-w-md">{profile.bio}</p>
              )}
              <div className="mt-3 flex items-center gap-4 text-sm">
                <Link
                  href={`/user/${username}/followers`}
                  className="hover:underline"
                >
                  <span className="font-semibold text-neutral-900">
                    {profile.followersCount}
                  </span>{" "}
                  <span className="text-neutral-600">followers</span>
                </Link>
                <Link
                  href={`/user/${username}/following`}
                  className="hover:underline"
                >
                  <span className="font-semibold text-neutral-900">
                    {profile.followingCount}
                  </span>{" "}
                  <span className="text-neutral-600">following</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          {!profile.isOwnProfile && (
            <button
              onClick={handleFollowToggle}
              disabled={actionLoading}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 ${
                isFollowing
                  ? "border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-50"
                  : "bg-neutral-900 text-white hover:bg-neutral-800"
              }`}
            >
              {actionLoading ? "..." : isFollowing ? "Unfollow" : "Follow"}
            </button>
          )}

          {profile.isOwnProfile && (
            <Link
              href="/settings"
              className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-900 hover:bg-neutral-50"
            >
              Edit Profile
            </Link>
          )}
        </div>
      </div>

      {/* Bucket Lists Section */}
      <div className="mt-6 rounded-2xl border bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-neutral-900">Bucket Lists</h2>

        {!profile.canViewBucketLists ? (
          <div className="mt-4 flex flex-col items-center justify-center py-12">
            <div className="rounded-full bg-neutral-100 p-4">
              <svg
                className="h-12 w-12 text-neutral-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </div>
            <h3 className="mt-4 text-lg font-medium text-neutral-900">
              This Account is Private
            </h3>
            <p className="mt-1 text-sm text-neutral-600">
              Follow @{username} to see their bucket lists
            </p>
            {!isFollowing && (
              <button
                onClick={handleFollowToggle}
                disabled={actionLoading}
                className="mt-4 rounded-lg bg-neutral-900 px-6 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
              >
                {actionLoading ? "Sending..." : "Send Follow Request"}
              </button>
            )}
          </div>
        ) : (
          <div className="mt-4">
            {/* TODO: Integrate with your bucket lists */}
            <div className="rounded-xl border bg-neutral-50 p-8 text-center">
              <p className="text-sm text-neutral-600">
                {profile.isOwnProfile
                  ? "You haven't added any places to your bucket list yet"
                  : `@${username} hasn't liked any places yet`}
              </p>
              {profile.isOwnProfile && (
                <Link
                  href="/explore"
                  className="mt-3 inline-block rounded-lg bg-neutral-900 px-4 py-2 text-sm text-white hover:bg-neutral-800"
                >
                  Explore Places
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}