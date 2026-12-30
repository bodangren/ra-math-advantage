"use client";

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

interface ErrorFallbackProps {
  error?: Error;
  reset?: () => void;
  title?: string;
  description?: string;
  showRefreshFallback?: boolean;
}

/**
 * Renders a user-friendly error card with optional reset and refresh actions.
 *
 * @param props - Error details, reset handler, title, description, and refresh flag
 * @returns An error fallback UI with action buttons
 */
export function ErrorFallback({
  error,
  reset,
  title = "Something went wrong",
  description = "An unexpected error occurred. Please try again or refresh the page.",
  showRefreshFallback = true,
}: ErrorFallbackProps) {
  return (
    <div className="min-h-[50vh] flex items-center justify-center p-4">
      <Card className="max-w-lg w-full border-destructive">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-foreground">{description}</p>
          {process.env.NODE_ENV === "development" && error && (
            <details className="mt-4">
              <summary className="text-xs cursor-pointer text-destructive">Error details</summary>
              <pre className="text-xs mt-2 p-2 bg-muted rounded overflow-auto text-foreground">
                {error.message}
                {"\n"}
                {error.stack}
              </pre>
            </details>
          )}
        </CardContent>
        <CardFooter className="flex gap-2">
          {reset && (
            <Button onClick={reset} variant="default" data-testid="error-reset-button">
              Try again
            </Button>
          )}
          {showRefreshFallback && !reset && (
            <Button
              onClick={() => window.location.reload()}
              variant="default"
              data-testid="error-refresh-button"
            >
              Refresh page
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
