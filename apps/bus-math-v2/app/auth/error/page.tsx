import Link from "next/link";

export default function Page() {
  return (
    <section className="mx-auto max-w-2xl space-y-4 px-6 py-12">
      <h1 className="font-display text-3xl">Sign-in failed</h1>
      <p>Try to sign in again. If the problem continues, ask your teacher for help.</p>
      <Link
        className="inline-flex min-h-11 items-center underline underline-offset-4"
        href="/auth/login"
      >
        Back to sign in
      </Link>
    </section>
  );
}

export const metadata = { title: "Sign-in error" };
