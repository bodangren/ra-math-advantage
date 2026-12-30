import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();
crons.interval(
  "Remove expired sign-in limits",
  { minutes: 15 },
  internal.loginRateLimits.cleanupStaleLoginRateLimits,
);
export default crons;
