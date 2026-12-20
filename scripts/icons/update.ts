// Makes src/styles/icons again, from the fonts of Font Awesome and the icons that our code uses.
import { globSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import subsetFont from "subset-font";
import { folder, fontAwesome, makeIcons } from "./icons.ts";

const { fonts, styles } = makeIcons();

for (const file of globSync(`${folder}/fonts/*.woff2`)) rmSync(file);

for (const { name, source, codes } of fonts) {
  const font = readFileSync(`${fontAwesome}/webfonts/${source}.ttf`);
  const letters = String.fromCodePoint(...codes.map((code) => Number.parseInt(code, 16)));
  const subset = await subsetFont(font, letters, { targetFormat: "woff2" });
  writeFileSync(`${folder}/fonts/${name}.woff2`, subset);
  console.log(`${name}: ${(subset.length / 1000).toFixed(1)} kB`);
}

for (const [name, css] of Object.entries(styles)) writeFileSync(`${folder}/${name}`, css);
