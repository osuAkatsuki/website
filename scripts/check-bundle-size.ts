// Fails if browsers would have to load more than we want them to. Run it after `pnpm build`.
import { readdirSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const assets = ".output/public/assets";

// In kB, as it goes over the wire. Raise a limit only if what it buys is worth it on a phone.
const limits = {
  /** What every page needs: React, the router, queries and the frame. */
  shared: 146,
  /** The biggest file that a single page adds. */
  page: 20,
  /** The texts in the biggest language. English ones are in the pages. */
  language: 30,
};

const languageFile = /^[a-z]{2}(-TW)?-/;

/** See the groups in vite.config.ts. */
const sharedFile = /^(index|react|libraries|shared|rolldown-runtime)-/;

const kind = (file: string): keyof typeof limits => {
  if (sharedFile.test(file)) return "shared";
  return languageFile.test(file) ? "language" : "page";
};

const files = readdirSync(assets)
  .filter((file) => file.endsWith(".js"))
  .map((file) => ({
    file,
    kind: kind(file),
    size: gzipSync(readFileSync(`${assets}/${file}`)).length / 1000,
  }));

const sizesOf = (wanted: keyof typeof limits) =>
  files.filter((file) => file.kind === wanted).map(({ size }) => size);

const sizes = {
  shared: sizesOf("shared").reduce((sum, size) => sum + size, 0),
  page: Math.max(...sizesOf("page")),
  language: Math.max(...sizesOf("language")),
};

for (const name of Object.keys(limits) as (keyof typeof limits)[]) {
  console.log(`${name}: ${sizes[name].toFixed(1)} of ${limits[name]} kB`);
  if (sizes[name] > limits[name]) process.exitCode = 1;
}
