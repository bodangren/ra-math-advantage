import { vi } from "vitest";
import { getCourse } from "@/lib/courses/registry";

// Authorize one seeded course for page tests. Route tests check the real course lookup.
export const availableCourses = [getCourse("im3")];
export const publishedCourses = async () => availableCourses;
export const enrolledCourses = vi.fn(async () => availableCourses);
