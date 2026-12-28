import { practiceOrigin } from "@/lib/precalc/practice/dashboard-checks";
import { referenceAngleReview, studentPrerequisitePath } from "@/lib/courses/prerequisites";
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
  const practice = /^\/student\/(im1|im2|im3|precalc)\/prerequisites\/?$/.exec(pathname);
  const skills = /^\/student\/im3\/practice\/skills\/?$/.test(pathname);
  const apCheck = /^\/student\/precalc\/lesson\/([1-4]\.[1-9]\d?)\/checks\/([1-9]\d*)\/?$/.exec(
    pathname,
  );
  const studentPage =
    /^\/student\/(?:dashboard|\w+\/(?:practice|knowledge-state|study(?:\/[\w-]+)*))\/?$/.test(
      pathname,
    );
  if (!approval && !preview && !studentPage && !apCheck && !practice && !skills) {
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
    if (practice || skills) {
      // The page checks the selected skill and pair against the course before reading answers.
      const course = practice?.[1];
      const lesson = single("lesson");
      const skill = single("skill");
      const form = single("form");
      const pair = single("pair");
      const from = single("from");
      if (skills && single("topics") === "1") {
        query = "?topics=1";
      } else if (course && lesson && studentPrerequisitePath(course, lesson)) {
        query = "?lesson=" + encodeURIComponent(lesson);
        if ((course === "im1" || course === "im2") && single("checkpoint") === "1")
          query += "&checkpoint=1";
      } else {
        if (
          (skills || course === "im3") &&
          skill &&
          /^math\.us-hs\.skill\.[\w-]+$/.test(skill) &&
          form &&
          /^[012]$/.test(form)
        )
          query = "?skill=" + skill + "&form=" + form;
        if (practice && pair && /^[1-9]\d{0,3}-[1-9]\d{0,3}$/.test(pair)) {
          query += (query ? "&" : "?") + "pair=" + pair;
          const review = course === "im3" && referenceAngleReview(pair, single("review"));
          if (review) query += "&review=" + review;
          if (course === "precalc" && from && /^[1-9]\d{0,3}$/.test(from)) query += "&from=" + from;
        }
      }
    } else if (apCheck || (preview && pathname.startsWith("/student/precalc/lesson/"))) {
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
