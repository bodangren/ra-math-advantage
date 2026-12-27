"use client";

import type { ReactNode } from "react";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { getConvexUrl } from "@math-platform/core-convex/config";

// Vinext inlines a direct public variable in browser builds. An indirect process.env
// lookup receives an empty object there. Keep the shared fallback for local development.
const url = process.env.NEXT_PUBLIC_CONVEX_URL?.trim() || getConvexUrl();
const client = new ConvexReactClient(url);

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  return <ConvexProvider client={client}>{children}</ConvexProvider>;
}
