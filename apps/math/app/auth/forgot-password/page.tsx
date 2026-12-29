import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-center text-2xl font-display font-semibold text-foreground">
        Forgot Password?
      </h1>
      <section className="space-y-1">
        <h2 className="font-semibold">Students</h2>
        <p className="text-sm">Ask your current teacher to reset your password.</p>
      </section>
      <section className="space-y-1">
        <h2 className="font-semibold">Teachers and administrators</h2>
        <p className="text-sm">
          Ask the person who manages the school app to restore your existing account. Give them your
          username and role.
        </p>
      </section>
      <p className="text-sm">
        Do not share your password. After you sign in, change your temporary password in Settings.
      </p>

      <div className="text-center">
        <Link href="/auth/login" className="inline-flex min-h-11 items-center text-sm underline">
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}
