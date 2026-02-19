"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { setToken } from "@/lib/api";

type Mode = "login" | "register";

type Props = {
  mode: Mode;
};

const BACKEND =
  (process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8080").replace(
    /\/$/,
    ""
  );

function safeJson(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export default function AuthCard({ mode }: Props) {
  const router = useRouter();

  const isLogin = mode === "login";

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function validate(): string | null {
    if (!email.trim()) return "Email is required";
    if (!password) return "Password is required";

    if (!isLogin) {
      if (!username.trim()) return "Username is required";
      if (!confirm) return "Please confirm your password";
      if (password !== confirm) return "Passwords do not match";
      if (password.length < 8) return "Password must be at least 8 characters";
    }
    return null;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    e.stopPropagation();
    setError(null);

    const v = validate();
    if (v) {
      setError(v);
      toast.error(v);
      return;
    }

    setLoading(true);
    try {
      const endpoint = isLogin ? "/auth/login" : "/auth/register";

      const payload = isLogin
        ? { email: email.trim(), password }
        : { username: username.trim(), email: email.trim(), password };

      const res = await fetch(`${BACKEND}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const raw = await res.text();
      const data = safeJson(raw) ?? {};

      if (!res.ok) {
        const msg =
          data?.error ??
          data?.message ??
          (raw?.trim() ? raw : "Request failed");
        setError(msg);
        toast.error(msg);
        return;
      }

      if (!isLogin) {
        toast.success("Account created! Please log in.");
        router.replace("/login");
        router.refresh();
        return;
      }

      // ✅ JWT login: backend should return { token: "..." }
      const token = data?.token;
      if (!token || typeof token !== "string") {
        throw new Error(
          "Login succeeded but backend did not return a token. Expected { token: string }."
        );
      }

      // ✅ store token so /api/me can send Authorization: Bearer ...
      setToken(token);

      toast.success("Logged in!");
      router.replace("/explore");
      router.refresh();
    } catch (err: any) {
      const msg = err?.message ?? "Network error";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-white/10 bg-zinc-950 p-8 text-white shadow-xl">
      <h2 className="text-3xl font-semibold">
        {isLogin ? "Login" : "Create account"}
      </h2>
      <p className="mt-1 text-sm text-white/70">
        {isLogin ? "Welcome back." : "Join Scoutio and start exploring."}
      </p>

      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
        {!isLogin && (
          <div className="space-y-1">
            <label className="text-sm text-white/80">Username</label>
            <input
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white placeholder-white/40 outline-none focus:border-white/30"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="yourname"
              autoComplete="username"
              disabled={loading}
            />
          </div>
        )}

        <div className="space-y-1">
          <label className="text-sm text-white/80">Email</label>
          <input
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white placeholder-white/40 outline-none focus:border-white/30"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            type="email"
            autoComplete="email"
            disabled={loading}
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm text-white/80">Password</label>
          <input
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white placeholder-white/40 outline-none focus:border-white/30"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="********"
            type="password"
            autoComplete={isLogin ? "current-password" : "new-password"}
            disabled={loading}
          />
        </div>

        {!isLogin && (
          <div className="space-y-1">
            <label className="text-sm text-white/80">Confirm password</label>
            <input
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white placeholder-white/40 outline-none focus:border-white/30"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="********"
              type="password"
              autoComplete="new-password"
              disabled={loading}
            />
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-white/90 disabled:opacity-60"
        >
          {loading ? "Please wait..." : isLogin ? "Login" : "Register"}
        </button>

        <div className="text-center text-sm text-white/70">
          {isLogin ? (
            <>
              Don&apos;t have an account?{" "}
              <button
                type="button"
                className="font-semibold text-white underline"
                onClick={() => router.push("/register")}
                disabled={loading}
              >
                Register
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                type="button"
                className="font-semibold text-white underline"
                onClick={() => router.push("/login")}
                disabled={loading}
              >
                Login
              </button>
            </>
          )}
        </div>
      </form>
    </div>
  );
}
