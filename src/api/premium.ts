import { z } from "zod/mini";
import { get } from "./client";

const premium = z.object({
  has_premium: z.boolean(),
  expiration: z.string(),
  /** The PayPal account that gets the money. */
  paypal_email: z.string(),
});

/** Returns whether the player has Akatsuki+ and until when, and what it takes to buy it. */
export const fetchPremium = () => get("/users/self/donor_info", {}, premium);
