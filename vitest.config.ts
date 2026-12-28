import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["registry/tokens/src/**/*.test.ts"],
  },
});
