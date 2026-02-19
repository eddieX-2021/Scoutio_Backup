"use client";

import { useEffect, useState } from "react";
import { getMe, getMyFollowCounts, type CurrentUser, type FollowCounts } from "@/lib/me";
import { updateProfile, uploadProfileImage, togglePrivacy } from "@/lib/profile";
import Link from "next/link";

export default function SettingsPage() {
  const [me, setMe] = useState<CurrentUser | null>(null);
  const [counts, setCounts] = useState<FollowCounts | null>(null);
  const [err, setErr] = useState<string | null>(null);
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editUsername, setEditUsername] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editIsPrivate, setEditIsPrivate] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = () => {
    Promise.all([getMe(), getMyFollowCounts()])
      .then(([u, c]) => {
        setMe(u);
        setCounts(c);
      })
      .catch((e) => setErr(e?.message ?? "Failed to load settings"));
  };

  const openModal = () => {
    if (!me) return;
    setEditUsername(me.username || "");
    setEditBio(me.bio || "");
    setEditIsPrivate(me.isPrivate || false);
    setImageFile(null);
    setImagePreview(null);
    setIsModalOpen(true);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErr("File must be an image");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErr("File size must be less than 5MB");
      return;
    }

    setImageFile(file);
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!me) return;
    
    setIsSaving(true);
    setErr(null);
    setUploadSuccess(false);
    
    try {
      // Step 1: Upload image if selected
      if (imageFile) {
        setIsUploadingImage(true);
        await uploadProfileImage(imageFile);
        setIsUploadingImage(false);
      }

      // Step 2: Update profile data
      const updated = await updateProfile({
        username: editUsername.trim() || undefined,
        bio: editBio,
        isPrivate: editIsPrivate,
      });

      setMe(updated);
      setIsModalOpen(false);
      setUploadSuccess(true);
      
      setTimeout(() => loadProfile(), 500);
      setTimeout(() => setUploadSuccess(false), 3000);
    } catch (e: any) {
      setErr(e?.message ?? "Failed to update profile");
    } finally {
      setIsSaving(false);
      setIsUploadingImage(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-neutral-900">Settings</h1>
      <p className="mt-1 text-sm text-neutral-600">Manage your Scoutio profile.</p>

      {err && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {err}
        </div>
      )}

      {uploadSuccess && (
        <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          Profile updated successfully!
        </div>
      )}

      {/* Main Profile Card */}
      <div className="mt-6 rounded-2xl border bg-white p-6 shadow-sm">
        {/* Profile Header */}
        <div className="flex items-start gap-4">
          <div className="relative h-20 w-20 flex-shrink-0">
            {me?.profileImageUrl ? (
              <img
                src={me.profileImageUrl}
                alt={me.username}
                className="h-20 w-20 rounded-full border object-cover"
              />
            ) : (
              <div className="h-20 w-20 rounded-full border bg-gradient-to-br from-neutral-100 to-neutral-200 flex items-center justify-center text-2xl font-semibold text-neutral-600">
                {me?.username?.[0]?.toUpperCase() || "?"}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xl font-semibold text-neutral-900">
              {me?.username || "Loading..."}
            </div>
            <div className="mt-0.5 text-sm text-neutral-600">{me?.email || ""}</div>
            {me?.isPrivate && (
              <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-700">
                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Private Account
              </div>
            )}
          </div>
        </div>

        {/* Bio */}
        <div className="mt-6 rounded-xl border bg-neutral-50 p-4">
          <div className="text-sm font-medium text-neutral-700">Bio</div>
          <div className="mt-1 text-sm text-neutral-600">
            {me?.bio || "No bio yet. Click 'Edit Profile' to add one."}
          </div>
        </div>

        {/* Stats */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Link 
            href={`/user/${me?.username}/followers`}
            className="rounded-xl border p-4 text-center hover:bg-neutral-50 transition-colors"
          >
            <div className="text-2xl font-semibold text-neutral-900">
              {counts?.followers ?? "–"}
            </div>
            <div className="mt-1 text-sm text-neutral-600">Followers</div>
          </Link>
          <Link 
            href={`/user/${me?.username}/following`}
            className="rounded-xl border p-4 text-center hover:bg-neutral-50 transition-colors"
          >
            <div className="text-2xl font-semibold text-neutral-900">
              {counts?.following ?? "–"}
            </div>
            <div className="mt-1 text-sm text-neutral-600">Following</div>
          </Link>
        </div>

        {/* Info Section */}
        <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-4">
          <div className="text-sm font-medium text-blue-900">Privacy Information</div>
          <ul className="mt-2 space-y-1 text-sm text-blue-700">
            <li>• All reviews are always public</li>
            <li>• {me?.isPrivate ? "Your bucket lists are private (followers only)" : "Your bucket lists are public (everyone can see)"}</li>
            <li>• {me?.isPrivate ? "New followers require your approval" : "Anyone can follow you"}</li>
          </ul>
        </div>

        {/* Edit Profile Button - Moved to bottom */}
        <button
          onClick={openModal}
          className="mt-6 w-full rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-neutral-800"
        >
          Edit Profile
        </button>
      </div>

      {/* Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-neutral-900">Edit Profile</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-neutral-500 hover:text-neutral-700"
                disabled={isSaving}
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="mt-6 space-y-5">
              {/* Profile Image */}
              <div>
                <label className="block text-sm font-medium text-neutral-900">
                  Profile Picture
                </label>
                <div className="mt-2 flex items-center gap-4">
                  <div className="h-16 w-16 flex-shrink-0">
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="h-16 w-16 rounded-full border object-cover"
                      />
                    ) : me?.profileImageUrl ? (
                      <img
                        src={me.profileImageUrl}
                        alt={me.username}
                        className="h-16 w-16 rounded-full border object-cover"
                      />
                    ) : (
                      <div className="h-16 w-16 rounded-full border bg-neutral-100 flex items-center justify-center text-lg font-semibold text-neutral-600">
                        {me?.username?.[0]?.toUpperCase() || "?"}
                      </div>
                    )}
                  </div>
                  <label className="cursor-pointer rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageSelect}
                      disabled={isSaving}
                      className="sr-only"
                    />
                    Choose New Image
                  </label>
                </div>
                <p className="mt-1 text-xs text-neutral-500">
                  Max 5MB. JPG, PNG, or WebP
                </p>
              </div>

              {/* Username */}
              <div>
                <label className="block text-sm font-medium text-neutral-900">
                  Username
                </label>
                <input
                  type="text"
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                  placeholder="Enter username"
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
                  disabled={isSaving}
                />
              </div>

              {/* Bio */}
              <div>
                <label className="block text-sm font-medium text-neutral-900">
                  Bio
                </label>
                <textarea
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Tell us about yourself..."
                  maxLength={500}
                  rows={4}
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
                  disabled={isSaving}
                />
                <div className="mt-1 text-xs text-neutral-500 text-right">
                  {editBio.length}/500 characters
                </div>
              </div>

              {/* Privacy Toggle */}
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <div className="text-sm font-medium text-neutral-900">Private Account</div>
                  <div className="mt-0.5 text-xs text-neutral-600">
                    Require approval for new followers
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEditIsPrivate(!editIsPrivate)}
                  disabled={isSaving}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    editIsPrivate ? "bg-neutral-900" : "bg-neutral-300"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      editIsPrivate ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setIsModalOpen(false)}
                disabled={isSaving}
                className="flex-1 rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving || isUploadingImage}
                className="flex-1 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
              >
                {isUploadingImage
                  ? "Uploading..."
                  : isSaving
                  ? "Saving..."
                  : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}