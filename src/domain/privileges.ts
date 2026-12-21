/** What a player is allowed to do, as bits of a number. Only those that the website asks about. */
const bits = {
  /** Without it, others can't see the player. */
  public: 1 << 0,
  /** Without it, the player can't log in. */
  logIn: 1 << 1,
  supporter: 1 << 2,
  adminPanel: 1 << 3,
  manageUsers: 1 << 4,
  /** New players have it until they log in to the game. */
  pendingVerification: 1 << 20,
  /** Akatsuki+ */
  premium: 1 << 23,
} as const;

type Privilege = keyof typeof bits;

const hasPrivilege = (privileges: number, privilege: Privilege): boolean =>
  (privileges & bits[privilege]) !== 0;

/** What only some players may do, and the privilege that it takes. Akatsuki+ comes with both supporter and premium. */
const neededPrivileges = {
  renameAnytime: "supporter",
  haveCustomBadge: "supporter",
  haveProfileBackground: "supporter",
  haveGifBackground: "premium",
  haveClanBackground: "premium",
  haveAccentColour: "premium",
  havePlusMark: "premium",
  chooseLeaderboardSize: "premium",
  seeFollowers: "premium",
  openAdminPanel: "adminPanel",
  seeAccountStates: "adminPanel",
  manageUsers: "manageUsers",
} as const satisfies Record<string, Privilege>;

export type Permission = keyof typeof neededPrivileges;

/** Returns whether a player may do something that others may not. Visitors who aren't logged in may do none of it. */
export const may = (player: { privileges: number } | null, permission: Permission): boolean =>
  player !== null && hasPrivilege(player.privileges, neededPrivileges[permission]);

/** Everybody can change their name once. */
export const mayRename = (player: { privileges: number; has_free_username_change: boolean }): boolean =>
  player.has_free_username_change || may(player, "renameAnytime");

export type AccountState = "normal" | "pending" | "banned" | "restricted" | "locked";

/** Returns if an account can be used: staff may have blocked it, and new ones have to log in to the game first. */
export const accountStateOf = (privileges: number): AccountState => {
  const isPublic = hasPrivilege(privileges, "public");
  const canLogIn = hasPrivilege(privileges, "logIn");
  if (isPublic) return canLogIn ? "normal" : "locked";
  if (canLogIn) return "restricted";
  return hasPrivilege(privileges, "pendingVerification") ? "pending" : "banned";
};
