/** Who can join a clan, with the numbers that the API uses. */
export const joinPolicies = { closed: 0, open: 1, inviteOnly: 2 } as const;

interface Clan {
  id: number;
  owner: number;
  status: number;
}

interface Player {
  id: number;
  clan_id: number;
}

/** What somebody can do about being in a clan. */
export type MembershipAction =
  "logIn" | "join" | "joinWithInvite" | "leave" | "disband" | "nothingClosed" | "nothingInAnotherClan";

export const membershipAction = (clan: Clan, player: Player | null): MembershipAction => {
  if (!player) return clan.status === joinPolicies.closed ? "nothingClosed" : "logIn";
  if (player.clan_id === clan.id) return player.id === clan.owner ? "disband" : "leave";
  if (player.clan_id !== 0) return "nothingInAnotherClan";
  if (clan.status === joinPolicies.open) return "join";
  return clan.status === joinPolicies.inviteOnly ? "joinWithInvite" : "nothingClosed";
};
