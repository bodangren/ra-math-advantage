import { practiceOrigin } from "@/lib/precalc/practice/dashboard-checks";
import { teacherPreviewPath } from "@/lib/student/navigation";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  getRequestSessionClaims,
  getAuthJwtSecret,
  verifySessionToken,
} from "@math-platform/core-auth";

const DEV_COMPONENT_APPROVAL_PATTERN = /^\/dev\/component-approval/;

// Preserve the requested student page before the student layout sends signed-out users to the dashboard.
// The layout and page still check the active credential and role.
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const approval = DEV_COMPONENT_APPROVAL_PATTERN.test(pathname);

  const preview = teacherPreviewPath(pathname);
  const apCheck = /^\/student\/precalc\/lesson\/([1-4]\.[1-9]\d?)\/checks\/([1-9]\d*)\/?$/.exec(
    pathname,
  );
  const studentPage =
    /^\/student\/(?:dashboard|\w+\/(?:practice|knowledge-state|study(?:\/[\w-]+)*))\/?$/.test(
      pathname,
    );
  if (!approval && !preview && !studentPage && !apCheck) {
    return NextResponse.next();
  }

  const claims = await getRequestSessionClaims(request, (token) =>
    verifySessionToken(token, getAuthJwtSecret()),
  );
  if (!claims) {
    const loginUrl = new URL("/auth/login", request.url);
    // Only carry the selection used by the destination. Drop transport and unrelated parameters.
    const params = new URL(request.url).searchParams;
    const single = (key: string) => {
      const values = params.getAll(key);
      return values.length === 1 ? values[0] : undefined;
    };
    const number = (key: string) => {
      const value = single(key);
      return value && /^[1-9]\d?$/.test(value) ? `?${key}=${value}` : "";
    };
    let query = "";
    if (apCheck || (preview && pathname.startsWith("/student/precalc/lesson/"))) {
      const topic = apCheck?.[1] ?? pathname.split("/")[4];
      query = practiceOrigin(topic, single("exercise"), apCheck?.[2], single("from")).query;
    } else if (preview) {
      const review = pathname.startsWith("/student/im3/") ? number("review") : "";
      query = review || number("phase");
    } else if (/^\/student\/\w+\/study\/(?:matching|speed-round)\/?$/.test(pathname)) {
      query = number("module");
    }
    loginUrl.searchParams.set("redirect", pathname + query);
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
  matcher: ["/dev/component-approval/:path*", "/student/:path*"],
};
