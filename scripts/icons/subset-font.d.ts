declare module "subset-font" {
  /** Returns the font with only the letters of a text. */
  const subsetFont: (font: Buffer, letters: string, options: { targetFormat: "woff2" }) => Promise<Buffer>;
  export = subsetFont;
}
