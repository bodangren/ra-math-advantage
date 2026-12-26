"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function loginDestination(student: boolean, requested: string | null) {
  const area = student ? "/student/" : "/teacher/";
  const dashboard = area + "dashboard";
  if (!requested || requested.includes("\\")) return dashboard;
  const [path] = requested.split(/[?#]/);
  if (
    !/^\/[\w.-]+(?:\/[\w.-]+)*\/?$/.test(path) ||
    path.split("/").some((part) => part === "." || part === "..")
  )
    return dashboard;
  return path.startsWith(area) || path === "/curriculum" || path === "/settings"
    ? requested
    : dashboard;
}

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "submitting" | "signedIn">("idle");
  const { signIn, user, profile, loading } = useAuth();
  const router = useRouter();
  const search = useSearchParams();
  const requested = search.get("redirect");
  const registerHref = requested
    ? "/auth/register?redirect=" + encodeURIComponent(requested)
    : "/auth/register";

  useEffect(() => {
    if (status !== "signedIn" || loading || !user?.id || user.id !== profile?.id) return;
    router.replace(loginDestination(profile.role === "student", requested));
  }, [status, loading, user, profile, requested, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatus("submitting");
    try {
      await signIn(username, password);
      setStatus("signedIn");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
      setStatus("idle");
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-primary-text mb-2" style={{ fontSize: "32px", fontWeight: 510 }}>
            Sign In
          </h1>
          <p className="text-secondary-text">Sign in to AP Precalculus</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {search.get("registered") === "1" && <p role="status">Account created. Sign in.</p>}
          {error && (
            <div
              role="alert"
              className="bg-error/10 border border-error/30 rounded-comfortable p-3 text-sm text-error"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="username"
              className="block text-sm text-secondary-text mb-1"
              style={{ fontWeight: 510 }}
            >
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="input-field w-full"
              required
              autoComplete="username"
              maxLength={255}
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm text-secondary-text mb-1"
              style={{ fontWeight: 510 }}
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field w-full"
              required
              autoComplete="current-password"
              maxLength={255}
            />
          </div>

          <button
            type="submit"
            disabled={loading || status !== "idle"}
            className="btn-primary w-full disabled:opacity-50"
          >
            {status !== "idle" ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="text-center text-muted-text text-sm mt-6">
          Don&apos;t have an account?{" "}
          <Link
            href={registerHref}
            className="text-accent hover:text-accent-light transition-colors"
          >
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
