import Link from "next/link";
import { PageNotFound } from "@math-platform/app-shell/layout";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl">
      <PageNotFound />
      <Link
        href="/curriculum"
        className="mx-6 mb-8 inline-flex min-h-11 items-center underline underline-offset-4"
      >
        Curriculum
      </Link>
    </div>
  );
}
