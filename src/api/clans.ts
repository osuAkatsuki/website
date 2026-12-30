import { z } from "zod/mini";
import { parseId } from "#/domain/ids";
import type { ModeChoice } from "#/domain/modes";
import { avatarUrls } from "./avatarUrls";
import { backgroundUrls } from "./backgroundUrls";
import { get, send, sendOnly, upload } from "./client";
import type { ImageRefusal } from "./personalisation";

export interface ClanLeaderboardChoice extends ModeChoice {
  page: number;
}

export const clansPerPage = 50;

// The database has a space where nothing was entered.
const enteredText = z.string().check(z.trim());

const listOptions = ({ mode, variant, page }: ClanLeaderboardChoice) => ({
  m: mode,
  rx: variant,
  p: page,
  l: clansPerPage,
});

const firstPlaces = z.object({ clan: z.number(), name: z.string(), tag: enteredText, count: z.number() });

/** Returns the clans whose members have the most first places. */
export const fetchClansByFirstPlaces = async (choice: ClanLeaderboardChoice) => {
  const { clans } = await get(
    "/clans/stats/first",
    listOptions(choice),
    z.object({ clans: z.nullable(z.array(firstPlaces)) }),
  );
  return clans ?? [];
};

const performance = z.object({
  id: z.number(),
  name: z.string(),
  tag: enteredText,
  chosen_mode: z.object({
    ranked_score: z.number(),
    pp: z.number(),
    accuracy: z.number(),
    playcount: z.number(),
  }),
});

export const fetchClansByPerformance = async (choice: ClanLeaderboardChoice) => {
  const { clans } = await get(
    "/clans/stats/all",
    listOptions(choice),
    z.object({ clans: z.nullable(z.array(performance)) }),
  );
  return clans ?? [];
};

const member = z.object({
  id: z.number(),
  username: z.string(),
  country: z.string(),
  avatar_urls: avatarUrls,
  privileges: z.number(),
  registered_on: z.string(),
});

const clan = z.object({
  id: z.number(),
  name: z.string(),
  tag: enteredText,
  description: enteredText,
  /** The address of a picture. It's empty without one. */
  icon: z.string(),
  /** Null without one, and while the owner doesn't have Akatsuki+. */
  background_urls: z.nullable(backgroundUrls),
  owner: z.number(),
  /** One of joinPolicies. */
  status: z.number(),
  /** Everybody who isn't restricted, with the owner. */
  members: z.array(member),
});

export type Clan = z.infer<typeof clan>;

/** Returns a clan by its id or its name, and refuses with status 404 if there's none. */
export const fetchClan = async (idOrName: string): Promise<Clan> => {
  const id = parseId(idOrName);
  const answer = await get("/clans/members", id ? { id } : { name: idOrName }, z.object({ clan }));
  return answer.clan;
};

export interface ClanStatsChoice extends ModeChoice {
  clanId: number;
}

const stats = z.object({
  global_leaderboard_rank: z.number(),
  pp: z.number(),
  ranked_score: z.number(),
  total_score: z.number(),
  playcount: z.number(),
  replays_watched: z.number(),
  total_hits: z.number(),
});

/** Returns what a clan's members have achieved together in a mode. */
export const fetchClanStats = async ({ clanId, mode, variant }: ClanStatsChoice) => {
  const { clan: found } = await get(
    "/clans/stats",
    { id: clanId, m: mode, rx: variant },
    z.object({ clan: z.object({ chosen_mode: stats }) }),
  );
  return found.chosen_mode;
};

const rankedMember = z.object({
  id: z.number(),
  username: z.string(),
  country: z.string(),
  avatar_urls: avatarUrls,
  chosen_mode: z.object({
    pp: z.number(),
    accuracy: z.number(),
    /** Null if they aren't on the leaderboard, for example because they haven't played for a while. */
    global_leaderboard_rank: z.nullable(z.number()),
  }),
});

export type RankedMember = z.infer<typeof rankedMember>;

/** Returns a clan's members with their statistics in a mode. Who has the most pp is the first. */
export const fetchRankedMembers = async ({ clanId, mode, variant }: ClanStatsChoice) => {
  const { members } = await get(
    "/clans/members/stats",
    { id: clanId, m: mode, rx: variant },
    z.object({ members: z.nullable(z.array(rankedMember)) }),
  );
  return members ?? [];
};

const clanPlay = z.object({
  id: z.string(),
  pp: z.number(),
  /** The bits of the mods. */
  mods: z.number(),
  user: z.object({ id: z.number(), username: z.string(), avatar_urls: avatarUrls }),
  beatmap: z.object({ beatmap_id: z.number(), beatmapset_id: z.number(), song_name: z.string() }),
});

export type ClanPlay = z.infer<typeof clanPlay>;

export const playsPerClan = 8;

/** Returns the play of each member that gave the most pp in a mode, and the best of those first. */
export const fetchClanPlays = async ({ clanId, mode, variant }: ClanStatsChoice) => {
  const { scores } = await get(
    "/clans/scores/best",
    { id: clanId, m: mode, rx: variant, l: playsPerClan },
    z.object({ scores: z.nullable(z.array(clanPlay)) }),
  );
  return scores ?? [];
};

/** Open clans can be joined by their id, and all others that aren't closed with an invite. */
export type WayToJoin = { id: number } | { invite: string };

export type JoinClanRefusal = "already_in_a_clan" | "closed" | "full" | "invite_not_found" | "clan_not_found";

/** Joins a clan, and returns its name. */
export const joinClan = async (way: WayToJoin) => {
  const { clan: joined } = await send("/clans/join", way, z.object({ clan: z.object({ name: z.string() }) }));
  return joined.name;
};

export type LeaveClanRefusal = "clan_changed";

/**
 * Leaves a clan, or disbands it, which only its owner can. Refuses if that isn't possible anymore, for example because the
 * player has become the owner since they opened its page.
 */
export const leaveClan = ({ id, disband }: { id: number; disband: boolean }) =>
  sendOnly("/clans/leave", { clan_id: id, disband });

const ownClan = z.object({
  id: z.number(),
  name: z.string(),
  tag: enteredText,
  description: enteredText,
  /** The address of a picture. It's empty without one. */
  icon: z.string(),
  background_urls: z.nullable(backgroundUrls),
  status: z.number(),
  /** Empty if there's none. */
  invite: z.string(),
});

export type OwnClan = z.infer<typeof ownClan>;

/** Returns the clan that the player owns, with what only its owner may see, or null. */
export const fetchOwnClan = async (): Promise<OwnClan | null> => {
  const answer = await get("/clans/self", {}, z.object({ clan: z.nullable(ownClan) }));
  return answer.clan;
};

export interface NewClan {
  name: string;
  tag: string;
  description: string;
}

/** What can be wrong with a clan's name and tag. */
export type ChangeClanRefusal = "name_invalid" | "name_taken" | "tag_invalid" | "tag_taken";

export type CreateClanRefusal = ChangeClanRefusal | "closed" | "already_in_a_clan";

/** Creates a clan that the player owns, and returns its id. */
export const createClan = async (clan: NewClan) => {
  const { clan_id: id } = await send("/clans/create", clan, z.object({ clan_id: z.number() }));
  return id;
};

export interface ClanChanges {
  name: string;
  tag: string;
  description: string;
  status: number;
}

/** Changes the clan that the player owns. */
export const changeClan = ({ name, tag, description, status }: ClanChanges) =>
  sendOnly("/clans/settings", { name, tag, desc: description, status });

export type ClanImageRefusal = ImageRefusal | "not_clan_owner" | "clan_not_found" | "supporters_only";

/** Saves an image as the icon of the clan that the player owns, or removes the icon. */
export const saveClanIcon = (image: File | null) =>
  image ? upload("/clans/self/icon", image) : sendOnly("/clans/self/icon/delete", {});

/** Saves an image as the background of the clan that the player owns, or removes the background. */
export const saveClanBackground = (image: File | null) =>
  image ? upload("/clans/self/background", image) : sendOnly("/clans/self/background/delete", {});

/** Replaces the invite of the clan that the player owns. */
export const generateInvite = () => sendOnly("/clans/invite", {});

/** Removes a member from the clan that the player owns. */
export const kickMember = (playerId: number) => sendOnly("/clans/kick", { user: playerId });

/** Makes a member the owner of the clan that the player owns. */
export const transferClan = (playerId: number) =>
  sendOnly("/clans/transfer-ownership", { new_owner_user_id: playerId });
