// src/lib/profile.ts
import { backendFetch } from "./api";

export type ProfileData = {
  id: number;
  name: string;
  email: string;
  username: string;
  bio: string;
  isPrivate: boolean;
  profileImageKey: string;
  profileImageUrl: string;
};

export type PresignedUploadResponse = {
  key: string;
  uploadUrl: string;
};

/**
 * Get current user's profile
 */
export async function getMyProfile(): Promise<ProfileData> {
  const res = await backendFetch("/api/profile/me");
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

/**
 * Update profile (username, bio, and/or privacy)
 */
export async function updateProfile(data: {
  username?: string;
  bio?: string;
  isPrivate?: boolean;
}): Promise<ProfileData> {
  const res = await backendFetch("/api/profile", {
    method: "PUT",
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

/**
 * Toggle account privacy
 */
export async function togglePrivacy(): Promise<{ isPrivate: boolean }> {
  const res = await backendFetch("/api/profile/privacy", {
    method: "POST",
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

/**
 * Request a presigned URL for profile image upload
 */
export async function requestProfileImageUpload(
  file: File
): Promise<PresignedUploadResponse> {
  const res = await backendFetch("/api/profile/image/presign", {
    method: "POST",
    body: JSON.stringify({
      contentType: file.type,
      filename: file.name,
    }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

/**
 * Upload file directly to S3 using presigned URL
 */
export async function uploadToS3(uploadUrl: string, file: File): Promise<void> {
  const res = await fetch(uploadUrl, {
    method: "PUT",
    body: file,
    headers: {
      "Content-Type": file.type,
    },
    mode: "cors",
  });
  
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`S3 upload failed: ${text}`);
  }
}

/**
 * Complete profile image upload flow
 */
export async function uploadProfileImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("File must be an image");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("File size must be less than 5MB");
  }

  const { key, uploadUrl } = await requestProfileImageUpload(file);
  await uploadToS3(uploadUrl, file);
  return key;
}

/**
 * Get current profile image URL (presigned GET URL)
 */
export async function getProfileImageUrl(): Promise<string> {
  const res = await backendFetch("/api/profile/image/url");
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return data.url || "";
}