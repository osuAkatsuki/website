// Makes src/styles/icons again, from the fonts of Font Awesome and the icons that our code uses.
import { globSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import subsetFont from "subset-font";
import { folder, fontAwesome, makeIcons, sources } from "./icons.ts";

const { fonts, styles } = makeIcons();

for (const file of globSync(`${folder}/*.woff2`)) rmSync(file);

for (const { name, font, codes } of fonts) {
  const original = readFileSync(`${fontAwesome}/webfonts/${sources[font]}.ttf`);
  const letters = String.fromCodePoint(...codes.map((code) => Number.parseInt(code, 16)));
  const subset = await subsetFont(original, letters, { targetFormat: "woff2" });
  writeFileSync(`${folder}/${name}.woff2`, subset);
  console.log(`${name}: ${codes.length} icons, ${(subset.length / 1000).toFixed(1)} kB`);
}

for (const [name, css] of Object.entries(styles)) writeFileSync(`${folder}/${name}`, css);
