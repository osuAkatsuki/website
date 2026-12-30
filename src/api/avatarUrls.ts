import { z } from "zod/mini";

/** Where a player's avatar is. Another avatar has other addresses, so browsers keep the pictures. */
export const avatarUrls = z.object({
  /** 136 pixels wide and high, for lists. */
  small: z.string(),
  /** 256 pixels wide and high. */
  large: z.string(),
});

export type AvatarUrls = z.infer<typeof avatarUrls>;
