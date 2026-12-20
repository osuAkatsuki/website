import { z } from "zod/mini";
import { get } from "./client";

const member = z.object({
  id: z.number(),
  username: z.string(),
  country: z.string(),
  registered_on: z.string(),
});

/** Returns the first 50 players who have a badge. */
export const fetchBadgeMembers = async (badgeId: number) => {
  const { members } = await get(
    "/badges/members",
    { id: badgeId },
    z.object({ members: z.nullable(z.array(member)) }),
  );
  return members ?? [];
};
