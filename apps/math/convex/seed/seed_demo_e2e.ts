import { internalAction, type ActionCtx } from "../_generated/server";
import { internal } from "../_generated/api";
import { E2E_SEED_KEY } from "../../e2e/selectors";
import { demoSeedEnabled } from "./seed_demo_env";

interface DemoResult {
  demo: { success: boolean; error?: string };
  progress: { success: boolean; error?: string };
}

export async function seedDemoData(ctx: ActionCtx): Promise<DemoResult> {
  if (!demoSeedEnabled()) throw new Error("IM3 demo seeding is disabled.");
  try {
    await ctx.runMutation(internal.seed.seed_demo_env.seedDemoEnv, {});
  } catch (error) {
    return {
      demo: { success: false, error: error instanceof Error ? error.message : "Unknown error" },
      progress: { success: false, error: "Demo account setup failed." },
    };
  }

  try {
    await ctx.runMutation(internal.seed.seed_demo_progress.seedDemoProgress, {});
    return { demo: { success: true }, progress: { success: true } };
  } catch (error) {
    return {
      demo: { success: true },
      progress: { success: false, error: error instanceof Error ? error.message : "Unknown error" },
    };
  }
}

export const seedDemoE2E = internalAction({
  args: {},
  handler: async (ctx) => ({
    seedKey: E2E_SEED_KEY,
    ...(await seedDemoData(ctx)),
  }),
});
