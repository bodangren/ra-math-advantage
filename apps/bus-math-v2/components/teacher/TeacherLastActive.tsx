"use client";

import { useSyncExternalStore } from "react";
import { formatTeacherLastActive } from "@/lib/teacher/progress";

export function TeacherLastActive({ value }: { value: string | null }) {
  // Server HTML and the hydration pass must match before the browser supplies its time zone.
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  if (!value) return formatTeacherLastActive(value);
  return <time dateTime={value}>{ready ? formatTeacherLastActive(value) : null}</time>;
}
