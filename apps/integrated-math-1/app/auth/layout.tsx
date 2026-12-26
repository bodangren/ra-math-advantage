import { Suspense, type ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={<p role="status">Loading the account form…</p>}>{children}</Suspense>;
}
