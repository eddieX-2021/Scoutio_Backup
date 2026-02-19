"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8080";

export default function HomePage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    async function checkAuth() {
      try {
        const res = await fetch(`${BACKEND}/api/me`, {
          credentials: "include",
        });

        if (res.ok) {
          // User is logged in, redirect to explore
          router.push("/explore");
        } else {
          // User not logged in, stay on home page
          setChecking(false);
        }
      } catch (error) {
        // Error checking auth, stay on home page
        setChecking(false);
      }
    }

    checkAuth();
  }, [router]);

  if (checking) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-zinc-950 to-zinc-900 flex items-center justify-center">
        <div className="text-white text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-black via-zinc-950 to-zinc-900 text-white">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
        <div className="text-xl font-semibold">Scoutio</div>

        <div className="flex items-center gap-3">
          <Link
            className="rounded-xl border border-white/15 bg-white/10 px-4 py-2 hover:bg-white/15"
            href="/login"
          >
            Log in
          </Link>
          <Link
            className="rounded-xl bg-white px-4 py-2 font-medium text-black hover:bg-white/90"
            href="/register"
          >
            Register
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-6 py-12">
        <h1 className="text-4xl font-semibold leading-tight">
          Explore natural beauty anywhere.
        </h1>
        <p className="mt-3 max-w-2xl text-white/70">
          Search a city, see the map, discover parks, viewpoints, beaches, and more — then save and review your favorites.
        </p>
      </div>
    </main>
  );
}