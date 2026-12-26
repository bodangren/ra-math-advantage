import { teacherPreviewPath } from "@/lib/student/navigation";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  getRequestSessionClaims,
  getAuthJwtSecret,
  verifySessionToken,
} from "@math-platform/core-auth";

const DEV_COMPONENT_APPROVAL_PATTERN = /^\/dev\/component-approval/;

// Preserve the lesson path before the student layout sends signed-out users to the dashboard.
// The layout and page still check the active credential and role.
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const approval = DEV_COMPONENT_APPROVAL_PATTERN.test(pathname);

  const preview = teacherPreviewPath(pathname);
  if (!approval && !preview) {
    return NextResponse.next();
  }

  const claims = await getRequestSessionClaims(request, (token) =>
    verifySessionToken(token, getAuthJwtSecret()),
  );
  if (!claims) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (preview && (claims.role === "teacher" || claims.role === "admin")) {
    return NextResponse.redirect(new URL(preview, request.url));
  }

  if (approval && claims.role !== "admin") {
    return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dev/component-approval/:path*", "/student/lesson/:lessonSlug"],
};
