import { defineConfig } from 'vitest/config';

// Pilot test suite for IM3 Module 1 Skill Graph.
// Run from monorepo root: npx vitest run apps/math/curriculum/im3/skill-graph/__tests__/
export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
  },
});