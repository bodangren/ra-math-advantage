"use client";

import { getRoleAwareDashboardPath } from "@/lib/student/navigation";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";

/**
 * Shows the sign-in form and opens the user’s dashboard.
 *
 * @param props - Standard div props with optional className
 * @returns A card containing the login form
 */
export function LoginForm({ className, ...props }: React.ComponentPropsWithoutRef<"div">) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signIn, profile, user } = useAuth();

  /**
   * Handles the login form submission with error messaging.
   *
   * @param e - The form submission event
   */
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      await signIn(username, password);
    } catch (error: unknown) {
      // Display user-friendly error messages without technical details
      if (error instanceof Error) {
        if (error.message.includes("Invalid login credentials")) {
          setError("Invalid username or password. Please try again.");
        } else if (error.message.includes("Email not confirmed")) {
          setError("Please verify your email before you sign in.");
        } else {
          setError("Unable to sign in. Please try again later.");
        }
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
      setIsLoading(false);
    }
  };

  // Handle redirect after profile loads
  useEffect(() => {
    // Redirect if we have a user and profile
    if (user && profile) {
      const redirect = searchParams.get("redirect");

      const target =
        redirect?.startsWith("/") &&
        !redirect.startsWith("//") &&
        !redirect.includes("\\") &&
        new URL(redirect, window.location.origin).origin === window.location.origin
          ? redirect
          : getRoleAwareDashboardPath(profile.role);
      router.push(target);
      // Reset loading state
      queueMicrotask(() => setIsLoading(false));
    }
  }, [profile, user, router, searchParams]);

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader>
          <h1 className="text-2xl font-semibold">Sign in</h1>
          <CardDescription>Enter your username and password to sign in.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin}>
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  name="username"
                  type="text"
                  placeholder="Username"
                  required
                  autoComplete="username"
                  aria-required="true"
                  aria-invalid={error ? "true" : "false"}
                  aria-describedby={error ? "login-error" : undefined}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  aria-required="true"
                  aria-invalid={error ? "true" : "false"}
                  aria-describedby={error ? "login-error" : undefined}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <p className="text-sm text-muted-foreground">
                  Forgot your password? Ask your teacher to reset it. Teachers can contact the
                  school administrator.
                </p>
              </div>
              {error && (
                <div
                  id="login-error"
                  className="rounded-md border border-destructive bg-card p-3"
                  role="alert"
                  aria-live="polite"
                >
                  <p className="text-sm text-destructive">{error}</p>
                </div>
              )}
              <Button
                type="submit"
                className="w-full"
                aria-disabled={isLoading}
                aria-busy={isLoading}
              >
                {isLoading ? "Signing in..." : "Sign in"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
