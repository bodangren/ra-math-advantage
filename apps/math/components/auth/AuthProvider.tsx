"use client";

import { createContext, useContext, type ReactNode } from "react";

// Bind submissions to the account that opened the page, even if another tab signs in
// before the browser finishes loading the session.
export const LessonStudent = createContext<string | undefined>(undefined);

export function useLessonHeaders() {
  return { "content-type": "application/json", "x-lesson-user": useContext(LessonStudent) ?? "" };
}

export function StudentSession({ id, children }: { id: string; children: ReactNode }) {
  return <LessonStudent value={id}>{children}</LessonStudent>;
}

export { AuthProvider, useAuth, usernameToEmail } from "@math-platform/app-shell/auth";
export type { User, Profile } from "@math-platform/app-shell/auth";
