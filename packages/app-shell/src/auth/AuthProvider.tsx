"use client";

import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";

export interface User {
  id: string;
  email?: string;
}

export interface Profile {
  id: string;
  organization_id: string;
  username: string;
  role: "student" | "teacher" | "admin";
  display_name: string | null;
  avatar_url: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

export interface AuthContextValue {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (username: string, password: string) => Promise<void>;
  signOut: (redirectTo?: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

/**
 * Converts a username to an internal email address format.
 * @param {string} username - Username to convert
 * @returns {string} - Email address in internal domain format
 */
export function usernameToEmail(username: string): string {
  return `${username}@internal.domain`;
}

async function readSession() {
  const response = await fetch("/api/auth/session", { method: "GET", cache: "no-store" });
  if (!response.ok) throw new Error("Unable to load auth session");
  return response.json();
}

const signedOutAt = "app-signed-out-at=";

export function watchSession(onReturn: () => void, onChange = onReturn) {
  window.addEventListener("focus", onChange);
  window.cookieStore?.addEventListener("change", onChange);
  document.addEventListener("visibilitychange", onReturn);
  return () => {
    window.removeEventListener("focus", onChange);
    window.cookieStore?.removeEventListener("change", onChange);
    document.removeEventListener("visibilitychange", onReturn);
  };
}

// Remove the old page immediately, even if the next document loads slowly.
function leaveSession(path: string) {
  if (document.documentElement.hidden) return;
  document.documentElement.hidden = true;
  window.location.replace(path);
}

interface AuthProviderProps {
  children: ReactNode;
}

/**
 * Provide authentication context (user, profile, signIn, signOut) to children.
 * @param {AuthProviderProps} props - Children to render within the auth context
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadSession = async () => {
      setLoading(true);
      try {
        const payload = await readSession();
        if (cancelled) return;

        if (payload?.authenticated && payload?.user && payload?.profile) {
          setUser({ id: payload.user.id });
          setProfile(payload.profile as Profile);
        } else {
          setUser(null);
          setProfile(null);
        }
      } catch {
        if (!cancelled) {
          setUser(null);
          setProfile(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadSession();

    return () => {
      cancelled = true;
    };
  }, []);

  useLayoutEffect(() => {
    // A frozen or still-loading tab can miss the sign-out event. The cookie
    // contains only the time, so a later sign-in cannot revive an old document.
    const check = () => {
      const marker = document.cookie.split("; ").find((c) => c.startsWith(signedOutAt));
      const time = Number(marker?.slice(signedOutAt.length));
      if (time >= performance.timeOrigin && time <= Date.now()) leaveSession("/");
    };
    // Chrome runs window unload handlers in registration order. Register
    // before the lesson can become dirty. Only suppress a second warning
    // after the session has already ended.
    const leaving = (event: BeforeUnloadEvent) => {
      if (document.documentElement.hidden) event.stopImmediatePropagation();
    };
    const hide = (event: PageTransitionEvent) => {
      if (event.persisted) document.documentElement.hidden = true;
    };
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) {
        document.documentElement.hidden = false;
        check();
      }
    };
    check();
    const stop = watchSession(check);
    window.addEventListener("beforeunload", leaving, true);
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", restore);
    return () => {
      stop();
      window.removeEventListener("beforeunload", leaving, true);
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pageshow", restore);
    };
  }, []);

  const signIn = async (username: string, password: string) => {
    setLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.error ?? "Invalid login credentials");
      }

      const sessionPayload = await readSession();
      if (!sessionPayload?.authenticated || !sessionPayload?.user || !sessionPayload?.profile) {
        throw new Error("Invalid login credentials");
      }

      setUser({ id: sessionPayload.user.id });
      setProfile(sessionPayload.profile as Profile);
    } finally {
      setLoading(false);
    }
  };

  const signOut = async (redirectTo = "/") => {
    const response = await fetch("/api/auth/logout", { method: "POST", redirect: "error" });
    if (!response.ok || (await response.json())?.ok !== true) throw new Error("Sign-out failed");
    document.cookie = signedOutAt + Date.now() + "; Path=/; SameSite=Lax";
    leaveSession(redirectTo);
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * React hook to access auth context (user, profile, signIn, signOut).
 * @returns {AuthContextValue} AuthContextValue with user/profile/loading and auth methods
 * @throws {Error} If used outside of an AuthProvider
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
