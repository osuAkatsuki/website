/** A colour of osu!'s spectrum of star ratings, from the rating where it is. */
interface ColourStop {
  at: number;
  rgb: number;
}

/** osu!lazer's, in `OsuColour`: from grey for no rating, through blue, green, red and purple, to black. */
const spectrum: readonly ColourStop[] = [
  { at: 0.1, rgb: 0xaaaaaa },
  { at: 0.1, rgb: 0x4290fb },
  { at: 1.25, rgb: 0x4fc0ff },
  { at: 2, rgb: 0x4fffd5 },
  { at: 2.5, rgb: 0x7cff4f },
  { at: 3.3, rgb: 0xf6f05c },
  { at: 4.2, rgb: 0xff8068 },
  { at: 4.9, rgb: 0xff4e6f },
  { at: 5.8, rgb: 0xc645b8 },
  { at: 6.7, rgb: 0x6563de },
  { at: 7.7, rgb: 0x18158e },
  { at: 9, rgb: 0x000000 },
];

/** The colours of the text on the darkest ones */
const textSpectrum: readonly ColourStop[] = [
  { at: 9, rgb: 0xf6f05c },
  { at: 9.9, rgb: 0xff8068 },
  { at: 10.6, rgb: 0xff4e6f },
  { at: 11.5, rgb: 0xc645b8 },
  { at: 12.4, rgb: 0x6563de },
];

const channels = (rgb: number) => [(rgb >> 16) & 0xff, (rgb >> 8) & 0xff, rgb & 0xff];

const hex = (values: readonly number[]) =>
  `#${values.map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`;

/** Samples a spectrum as osu!lazer does: at the rating rounded to two decimals, between the stops around it. */
const sample = (stops: readonly ColourStop[], stars: number): string => {
  const at = Math.round(stars * 100) / 100;
  const after = stops.findIndex((stop) => at < stop.at);
  const from = after === -1 ? stops.at(-1) : stops[Math.max(after - 1, 0)];
  const to = after === -1 ? from : stops[after];
  if (from === undefined || to === undefined) throw new Error("A spectrum of star ratings has no colours.");
  const share = after <= 0 ? 0 : (at - from.at) / (to.at - from.at);
  const [start, end] = [channels(from.rgb), channels(to.rgb)];
  return hex(start.map((value, index) => value + ((end[index] ?? value) - value) * share));
};

/** The colour that osu! gives a star rating, such as blue for an easy beatmap and purple for a hard one. */
export const starColour = (stars: number): string => sample(spectrum, stars);

/** From here on, the colours are too dark for a dark background. */
const darkFrom = 6.7;

/** Like `starColour`, but it can also be seen on our cards. */
export const starColourOnCards = (stars: number): string => starColour(Math.min(stars, darkFrom));

/** The colour of a star rating's text on its colour. */
export const starTextColour = (stars: number): string => {
  if (stars < 6.5) return "rgb(0 0 0 / 75%)";
  if (stars < 9) return "#ffd966";
  return sample(textSpectrum, stars);
};
