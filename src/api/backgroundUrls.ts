import { z } from "zod/mini";

/** Where the background of a profile or a clan is. Another one has other addresses, so browsers keep the pictures. */
export const backgroundUrls = z.object({
  /** At most 1200 pixels wide. */
  small: z.string(),
  /** At most 2400 pixels wide, for sharp screens. */
  large: z.string(),
});

export type BackgroundUrls = z.infer<typeof backgroundUrls>;
