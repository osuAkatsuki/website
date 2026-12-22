import { defineConfig } from "vitest/config";
import { documents } from "./scripts/documents.ts";

export default defineConfig({
  plugins: [documents()],
  resolve: { tsconfigPaths: true },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "code",
          include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.ts", "tests/changes.test.tsx"],
        },
      },
      { extends: true, test: { name: "pages", include: ["tests/pages.test.ts"] } },
      {
        extends: true,
        test: {
          name: "browser",
          include: ["tests/browser.test.ts"],
          testTimeout: 30_000,
          // They mostly wait, each in a browser window of its own.
          sequence: { concurrent: true },
          maxConcurrency: 8,
        },
      },
    ],
  },
});
