"use client";

import { type MouseEvent, useState } from "react";
import { useAuth } from "../auth/AuthProvider";

interface LogoutButtonProps {
  className?: string;
  redirectTo?: string;
  children?: string;
}

export function LogoutButton({
  className,
  redirectTo = "/",
  children = "Logout",
}: LogoutButtonProps) {
  const { signOut } = useAuth();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  const logout = async (event: MouseEvent<HTMLButtonElement>) => {
    const menu = event.currentTarget.closest("details");
    // Ask the existing unsaved-work handlers before clearing the session.
    if (
      !window.dispatchEvent(new Event("beforeunload", { cancelable: true })) &&
      !window.confirm("You have unsaved work. Sign out and lose your changes?")
    )
      return;
    setPending(true);
    setFailed(false);
    try {
      await signOut(redirectTo);
    } catch {
      if (menu) menu.open = true;
      setPending(false);
      setFailed(true);
    }
  };

  return (
    <>
      <button
        type="button"
        data-testid="logout-button"
        onClick={logout}
        disabled={pending}
        className={
          className ??
          "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors hover:bg-accent"
        }
      >
        {children}
      </button>
      {failed && <p role="alert">Could not sign out. Try again.</p>}
    </>
  );
}
