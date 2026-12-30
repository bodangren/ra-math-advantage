import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();
crons.interval(
  "Remove expired sign-in limits",
  { minutes: 15 },
  internal.loginRateLimits.cleanupStaleLoginRateLimits,
);
crons.interval(
  "Remove expired chatbot limits",
  { hours: 1 },
  internal.rateLimits.cleanupStaleRateLimits,
);
export default crons;
