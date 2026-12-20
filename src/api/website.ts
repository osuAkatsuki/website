import { z } from "zod/mini";
import { get } from "./client";

const website = z.object({
  website_maintenance: z.boolean(),
  game_maintenance: z.boolean(),
  /** HTML that staff wrote. */
  alert: z.string(),
  homepage_alert: z.string(),
  clan_creation_open: z.boolean(),
  patcher_available: z.boolean(),
  /** Empty if there are no captchas, as in development. */
  captcha_site_key: z.string(),
});

/** Returns what staff can change about the website. */
export const fetchWebsite = () => get("/website", {}, website);
