import type { CSSProperties } from "react";

/** Gives a value to the styles of an element, which React's types don't know. */
export const customProperty = (name: `--${string}`, value: string | number) =>
  ({ [name]: value }) as CSSProperties;
