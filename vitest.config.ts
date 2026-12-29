import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const root = path.dirname(fileURLToPath(import.meta.url));

// Unit tests render the registry sources directly, so the StyleX Babel plugin
// compiles them exactly as the playground does. Mirrors tsconfig `paths` and
// the playground's shared options; no CSS is emitted in tests.
const stylexOptions = {
  aliases: {
    "@/lib/tokens.stylex": [path.join(root, "registry/tokens/out/tokens.stylex.ts")],
    "@/lib/*": [path.join(root, "registry/lib/*")],
    "@/components/ui/*": [path.join(root, "registry/ui/*")],
  },
  dev: false,
  runtimeInjection: false,
  styleResolution: "property-specificity",
  treeshakeCompensation: true,
  unstable_moduleResolution: { type: "commonJS", rootDir: root },
};

export default defineConfig({
  plugins: [react({ babel: { plugins: [["@stylexjs/babel-plugin", stylexOptions]] } })],
  resolve: {
    alias: [
      {
        find: /^@\/lib\/tokens\.stylex$/,
        replacement: path.join(root, "registry/tokens/out/tokens.stylex.ts"),
      },
      { find: /^@\/lib\/(.*)$/, replacement: path.join(root, "registry/lib/$1") },
      { find: /^@\/components\/ui\/(.*)$/, replacement: path.join(root, "registry/ui/$1") },
    ],
  },
  test: {
    environment: "node",
    include: ["registry/**/*.test.{ts,tsx}", "scripts/**/*.test.ts"],
    setupFiles: ["registry/ui/test-setup.ts"],
  },
});
