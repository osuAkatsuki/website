import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { documents } from "./scripts/documents.ts";
import { noServerFunctions } from "./scripts/no-server-functions.ts";

const apiUrl = process.env["API_URL"] ?? "http://127.0.0.1:40001";

/** In production, nginx sends these to the API and to profile-history-service. */
const developmentProxy = {
  "/api/v1/profile-history/**": {
    proxy: `${process.env["PROFILE_HISTORY_URL"] ?? apiUrl}/api/v1/profile-history/**`,
  },
  "/api/**": { proxy: `${apiUrl}/api/**` },
};

export default defineConfig(({ command }) => ({
  server: { port: 3000 },
  // Fails on a busy port instead of taking another one.
  preview: { strictPort: true },
  environments: {
    client: {
      build: {
        rolldownOptions: {
          output: {
            // Browsers keep a file until its content changes, and with it its name. After most deployments, only our code
            // has changed, so it's apart from the libraries.
            codeSplitting: {
              groups: [
                { name: "react", test: /node_modules\/(react|react-dom|scheduler)\// },
                // Without TanStack Start, which imports our code.
                { name: "libraries", test: /node_modules\/(?!\.pnpm|@tanstack\/(react-)?start)/ },
                // What fewer routes share is apart too, which takes more requests, but not every page loads it.
                { name: "shared", test: /\/src\/(?!routes|pages)/, minShareCount: 4 },
              ],
            },
          },
        },
      },
    },
  },
  plugins: [
    documents(),
    noServerFunctions(),
    tanstackStart({
      router: {
        codeSplittingOptions: {
          // Loaders and the schemas of what they load are only needed with their page.
          defaultBehavior: [["loader", "component", "errorComponent", "notFoundComponent"]],
        },
      },
    }),
    nitro({
      preset: "node-server",
      compressPublicAssets: { brotli: true, gzip: true },
      ...(command === "serve" && { routeRules: developmentProxy }),
    }),
    react(),
  ],
}));
