/// <reference types="vite/client" />

import { requireTeacherRequestClaims } from "@/lib/auth/server";

export async function GET(request: Request) {
  const claims = await requireTeacherRequestClaims(request);
  if (claims instanceof Response) return claims;

  // The shared offline report contains answer keys. Keep it in the Worker.
  const { default: report } =
    await import("../../../../../../outputs/hs-curriculum-review.html?raw");
  return new Response(report, {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Disposition": 'attachment; filename="hs-curriculum-review.html"',
      "Content-Type": "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
