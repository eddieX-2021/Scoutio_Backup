
"use client";

import { useState, useEffect } from "react";

type ProfileAvatarProps = {
  imageUrl?: string | null;
  username?: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
};

const sizeClasses = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-lg",
  xl: "h-20 w-20 text-2xl",
};

export default function ProfileAvatar({
  imageUrl,
  username = "?",
  size = "md",
  className = "",
}: ProfileAvatarProps) {
  const [imgError, setImgError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setImgError(false);
    setIsLoading(true);
  }, [imageUrl]);

  const showImage = imageUrl && !imgError;
  const initial = username?.[0]?.toUpperCase() || "?";
  const sizeClass = sizeClasses[size];

  return (
    <div className={`relative flex-shrink-0 ${sizeClass} ${className}`}>
      {showImage ? (
        <>
          <img
            src={imageUrl}
            alt={username}
            onLoad={() => setIsLoading(false)}
            onError={() => {
              setImgError(true);
              setIsLoading(false);
            }}
            className={`${sizeClass} rounded-full border object-cover transition-opacity ${
              isLoading ? "opacity-0" : "opacity-100"
            }`}
          />
          {isLoading && (
            <div
              className={`absolute inset-0 ${sizeClass} rounded-full border bg-neutral-100 flex items-center justify-center`}
            >
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-600" />
            </div>
          )}
        </>
      ) : (
        <div
          className={`${sizeClass} rounded-full border bg-gradient-to-br from-neutral-100 to-neutral-200 flex items-center justify-center font-semibold text-neutral-600`}
        >
          {initial}
        </div>
      )}
    </div>
  );
}

// Example usage:
// <ProfileAvatar imageUrl={user.profileImageUrl} username={user.username} size="lg" />