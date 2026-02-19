
import { useState, useEffect, useCallback } from "react";
import { getMe, type CurrentUser } from "@/lib/me";
import { updateBio, uploadProfileImage } from "@/lib/profile";

export function useProfile() {
  const [profile, setProfile] = useState<CurrentUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getMe();
      setProfile(data);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load profile");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const updateUserBio = useCallback(
    async (newBio: string) => {
      try {
        await updateBio(newBio);
        setProfile((prev) => (prev ? { ...prev, bio: newBio } : null));
        return { success: true };
      } catch (e: any) {
        return { success: false, error: e?.message ?? "Failed to update bio" };
      }
    },
    []
  );

  const uploadImage = useCallback(
    async (file: File) => {
      try {
        await uploadProfileImage(file);
        // Reload profile to get new image URL
        await loadProfile();
        return { success: true };
      } catch (e: any) {
        return {
          success: false,
          error: e?.message ?? "Failed to upload image",
        };
      }
    },
    [loadProfile]
  );

  return {
    profile,
    isLoading,
    error,
    reload: loadProfile,
    updateBio: updateUserBio,
    uploadImage,
  };
}

// Example usage in a component:
// const { profile, isLoading, error, updateBio, uploadImage } = useProfile();