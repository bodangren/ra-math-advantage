"use client";

import { useState, type FormEvent } from "react";
import type { UserRole } from "@math-platform/core-auth";
import {
  getPasswordRequirementText,
  validatePasswordForRole,
} from "@math-platform/core-auth/password-policy";
import { ThemeSwitcher } from "./ThemeSwitcher";

type Settings = {
  username: string;
  role: UserRole;
  organizationName?: string;
  passwordLimit?: number;
};

const fields = [
  ["currentPassword", "current-password", "Current password"],
  ["newPassword", "new-password", "New password"],
  ["confirmPassword", "confirm-password", "Confirm new password"],
] as const;

const retry = "Could not change your password. Try again.";

function ChangePasswordForm({ role, username, passwordLimit }: Settings) {
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"ready" | "saving" | "saved" | "expired">("ready");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status !== "ready") return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const currentPassword = String(values.get("currentPassword"));
    const newPassword = String(values.get("newPassword"));
    const confirmPassword = String(values.get("confirmPassword"));
    const issue =
      newPassword !== confirmPassword
        ? "New passwords do not match."
        : validatePasswordForRole(role, newPassword);
    if (issue) {
      setError(issue);
      return;
    }
    setError(null);
    setStatus("saving");
    try {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      if (response.status === 401) {
        form.reset();
        setStatus("expired");
        return;
      }
      if (response.ok && (await response.json())?.ok === true) {
        form.reset();
        setStatus("saved");
        return;
      }
      setError(response.status === 403 ? "Check your current password. Try again." : retry);
    } catch {
      setError(retry);
    }
    setStatus("ready");
  }

  if (status === "saved") return <p role="status">Password changed.</p>;
  if (status === "expired")
    return (
      <p role="alert">
        Your session ended.{" "}
        <a className="underline" href="/auth/login?redirect=/settings">
          Sign in
        </a>{" "}
        to change your password.
      </p>
    );
  return (
    <form
      action="/api/auth/change-password"
      method="post"
      onSubmit={handleSubmit}
      className="space-y-3"
    >
      <p id="password-policy">
        {getPasswordRequirementText(role)} Do not start or end with a space.
      </p>
      <input type="hidden" autoComplete="username" value={username} />
      {fields.map(([name, id, label]) => (
        <div key={name} className="space-y-1">
          <label htmlFor={id} className="block font-medium">
            {label}
          </label>
          <input
            id={id}
            name={name}
            type="password"
            autoComplete={name === "currentPassword" ? "current-password" : "new-password"}
            maxLength={name === "currentPassword" ? undefined : passwordLimit}
            aria-describedby={name === "newPassword" ? "password-policy" : undefined}
            required
            readOnly={status === "saving"}
            className="min-h-11 w-full rounded-md border border-current bg-transparent px-3 py-2 focus-visible:outline-2"
          />
        </div>
      ))}
      {error && (
        <p role="alert" className="font-semibold">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={status === "saving"}
        className="min-h-11 rounded-md bg-primary px-5 py-2 font-semibold text-primary-foreground disabled:opacity-60"
      >
        {status === "saving" ? "Saving…" : "Update password"}
      </button>
    </form>
  );
}

export function AccountSettings({ username, role, organizationName, passwordLimit }: Settings) {
  const dashboard =
    role === "parent"
      ? "/parent"
      : role === "student"
        ? "/student/dashboard"
        : "/teacher/dashboard";
  return (
    <div className="mx-auto max-w-2xl space-y-5 px-4 py-5 sm:px-6 [overflow-wrap:anywhere]">
      <a href={dashboard} className="inline-flex min-h-11 items-center underline">
        Back to dashboard
      </a>
      <h1 className="font-display text-3xl font-bold">Account settings</h1>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        <dt className="font-semibold">Username</dt>
        <dd>{username}</dd>
        <dt className="font-semibold">Role</dt>
        <dd>{role}</dd>
        {organizationName && (
          <>
            <dt className="font-semibold">Organization</dt>
            <dd>{organizationName}</dd>
          </>
        )}
      </dl>
      <section className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <h2 className="text-xl font-semibold">Appearance</h2>
        <ThemeSwitcher />
      </section>
      <section className="space-y-2 border-t pt-4">
        <h2 className="text-xl font-semibold">Change password</h2>
        <ChangePasswordForm
          key={username}
          username={username}
          role={role}
          passwordLimit={passwordLimit}
        />
      </section>
    </div>
  );
}
