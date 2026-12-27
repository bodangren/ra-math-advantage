import { coursePath } from "@/lib/courses/paths";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen } from "lucide-react";
import { getModuleConfig, getRegisteredModules } from "@/lib/practice-tests/modules";

/**
 * Renders a grid of module cards linking to individual practice test pages.
 *
 * @returns {JSX.Element} A practice test selection grid.
 */
export function PracticeTestSelection() {
  return (
    <main className="min-h-screen bg-muted/20 py-10">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-4xl space-y-8">
          <header>
            <h1 className="text-3xl font-semibold tracking-tight md:text-4xl mb-2">
              Practice Tests
            </h1>
            <p className="text-muted-foreground">Select a module for an ungraded practice test.</p>
          </header>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {getRegisteredModules().map((moduleNumber) => {
              const moduleConfig = getModuleConfig(moduleNumber);
              if (!moduleConfig) return null;
              return (
                <Link
                  href={coursePath("student", "im3", `study/practice-tests/${moduleNumber}`)}
                  key={moduleNumber}
                  className="block"
                >
                  <Card className="border-primary/20 bg-background hover:border-primary/40 transition-colors h-full">
                    <CardHeader className="pb-2">
                      <BookOpen className="h-6 w-6 text-primary" />
                      <CardTitle className="text-lg">
                        Module {moduleNumber} · {moduleConfig.title}
                      </CardTitle>
                    </CardHeader>
                    <CardDescription className="px-6">{moduleConfig.description}</CardDescription>
                    <CardContent className="pt-4">
                      <Button className="w-full" asChild>
                        <span>{moduleConfig.messaging.startTest}</span>
                      </Button>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>

          <div className="flex justify-start">
            <Button variant="secondary" asChild>
              <Link href={coursePath("student", "im3", "study")}>Back to Study Hub</Link>
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
