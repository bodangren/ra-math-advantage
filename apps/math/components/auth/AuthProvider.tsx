"use client";

import { createContext, type ReactNode } from "react";

// Bind submissions to the account that opened the page, even if another tab signs in
// before the browser finishes loading the session.
export const LessonStudent = createContext<string | undefined>(undefined);

export function StudentSession({ id, children }: { id: string; children: ReactNode }) {
  return <LessonStudent value={id}>{children}</LessonStudent>;
}

export { AuthProvider, useAuth, usernameToEmail } from "@math-platform/app-shell/auth";
export type { User, Profile } from "@math-platform/app-shell/auth";
