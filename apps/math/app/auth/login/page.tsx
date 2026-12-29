"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { teacherPreviewPath } from "@/lib/student/navigation";
import { useAuth, type Profile } from "@/components/auth/AuthProvider";

function loginDestination(role: Profile["role"]) {
  const requested = new URLSearchParams(window.location.search).get("redirect");
  const area = role === "student" ? "/student/" : "/teacher/";
  const dashboard = area + "dashboard";
  if (!requested) return dashboard;

  // Check the path before navigation can normalize it. Keep the original query and fragment.
  const [path] = requested.split(/[?#]/);
  if (
    !/^\/[\w.-]+(?:\/[\w.-]+)*\/?$/.test(path) ||
    path.split("/").some((part) => part === "." || part === "..")
  )
    return dashboard;
  if (role !== "student" && path.startsWith("/student/")) {
    return teacherPreviewPath(path) ?? dashboard;
  }
  if (
    path.startsWith(area) ||
    ["/settings", "/curriculum"].includes(path) ||
    /^\/curriculum\/\w+(?:\/preface)?$/.test(path)
  )
    return requested;
  if (role === "admin" && path === "/dev/component-approval") return requested;
  return dashboard;
}

/**
 * Renders the login page with a username/password form and handles authentication.
 *
 * @returns {JSX.Element} The rendered login page JSX.
 */
export default function LoginPage() {
  const { signIn, user, profile, loading } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "submitting" | "signedIn">("idle");
  const submitting = status === "submitting";
  const failure = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (error) failure.current?.focus();
  }, [error]);

  useEffect(() => {
    if (status !== "signedIn" || loading || !user?.id || user.id !== profile?.id) return;
    // This app also accepts parent sessions. The shared school profile omits that role.
    const role: string = profile.role;
    if (role === "parent") {
      const requested = new URLSearchParams(window.location.search).get("redirect");
      router.replace(requested === "/settings" ? requested : "/parent");
      return;
    }
    if (role !== "student" && role !== "teacher" && role !== "admin") return;
    router.replace(loginDestination(role));
  }, [loading, profile, router, status, user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatus("submitting");

    try {
      await signIn(username, password);
      setStatus("signedIn");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
      setStatus("idle");
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-display font-semibold text-foreground">Sign In</h1>
        <p className="text-sm text-muted-foreground">
          Enter your credentials to access your account
        </p>
      </div>

      <form onSubmit={handleSubmit} data-testid="login-form" className="space-y-4">
        {error && (
          <div
            ref={failure}
            role="alert"
            tabIndex={-1}
            className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {error}
          </div>
        )}

        <div className="space-y-2">
          <label htmlFor="username" className="text-sm font-medium text-foreground">
            Username
          </label>
          <input
            id="username"
            type="text"
            autoComplete="username"
            required
            disabled={loading || submitting}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            data-testid="login-username"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="Enter your username"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className="text-sm font-medium text-foreground">
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            disabled={loading || submitting}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            data-testid="login-password"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="Enter your password"
          />
        </div>

        <button
          type="submit"
          disabled={loading || submitting}
          data-testid="login-submit"
          className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
        >
          {submitting ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div className="text-center">
        <Link
          href="/auth/forgot-password"
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          Forgot your password?
        </Link>
      </div>
    </div>
  );
}
