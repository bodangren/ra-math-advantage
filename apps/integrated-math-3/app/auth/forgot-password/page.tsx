import Link from "next/link";

/**
 * Renders the forgot-password page that instructs users to contact their teacher or administrator.
 *
 * @returns {JSX.Element} The rendered forgot password page JSX.
 */
export default function ForgotPasswordPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-display font-semibold text-foreground">Forgot Password?</h1>
        <p className="text-sm text-muted-foreground">
          Please contact your teacher or administrator to reset your password.
        </p>
      </div>

      <div className="text-center">
        <Link href="/auth/login" className="inline-flex min-h-11 items-center text-sm underline">
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}
