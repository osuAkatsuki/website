// A stand-in for what the website talks to: akatsuki-api, profile-history-service and the game's server. The answers look
// like theirs. What's changed is remembered, and then in every answer that has it, so that tests can see what the
// website has to load again.
import {
  achievements,
  avatarUrls,
  backgroundUrls,
  beatmapset,
  countries,
  follower,
  history,
  makeClans,
  makePlay,
  makePlayers,
  maniaTags,
  matchEvents,
  mika,
  newcomer,
  nobody,
  noStatistics,
  noTitle,
  type Player,
  premiumTitle,
  ren,
  statistics,
  tags,
} from "./data.ts";

/** What's sent to change something. Each address gets some of these. */
type Changes = Partial<
  Record<"username" | "email" | "user_title" | "data" | "text" | "colour" | "accent_colour", string> &
    Record<"name" | "tag" | "desc" | "description" | "icon" | "invite" | "bg", string> &
    Record<"favourite_mode" | "status" | "user" | "new_owner_user_id" | "clan_id", number> &
    Pick<Player, "custom_badge"> & { id: number | string; disband: boolean }
>;

/** The API doesn't do something, and says why. */
class Refused extends Error {
  readonly status: number;

  constructor(status: number, reason: string) {
    super(reason);
    this.status = status;
  }
}

const found = <T>(value: T | undefined): T => {
  if (value === undefined) throw new Refused(404, "not_found");
  return value;
};

/** Returns a page of a list. The API says null if it's empty. */
const pageOf = <T>(items: readonly T[], query: URLSearchParams): T[] | null => {
  const length = Number(query.get("l") ?? 50);
  const start = (Number(query.get("p") ?? 1) - 1) * length;
  return start < items.length ? items.slice(start, start + length) : null;
};

/** Returns the first page of a list of scores, or the one after a score. The API ignores page numbers. */
const pageOfScores = <T extends { id: string }>(items: readonly T[], query: URLSearchParams): T[] | null => {
  const after = query.get("after");
  const length = Number(query.get("l") ?? 50);
  if (after === null) return items.length > 0 ? items.slice(0, length) : null;
  const last = items.findIndex(({ id }) => id === after);
  if (last === -1) throw new Refused(400, "bad_request");
  return last + 1 < items.length ? items.slice(last + 1, last + 1 + length) : null;
};

/** Returns the id of a player's score. */
export const scoreId = (playerId: number, index: number) => String((playerId - 9_000_000) * 1000 + index);

/** Answers a request for something below /api/v1. Returns null for what isn't here, and has to be added. */
export type Api = (request: Request) => Promise<Response | null>;

/** Makes one where nothing was changed yet, and where a player is logged in, or nobody. */
export const createApi = (loggedInAs?: number): Api => {
  let session = loggedInAs;
  let hasAccount = loggedInAs !== undefined;
  let discord: object | null = { id: "123", username: "mika_at_night" };
  let email = "mika@example.com";
  const players = makePlayers();
  const clans = makeClans();
  const pinned = new Set(players.map(({ id }) => scoreId(id, 20)));
  /** Who added whom. */
  const friends = new Set([
    ...[ren, nobody, nobody + 1].map((other) => `${mika} ${other}`),
    ...[ren, follower, follower + 1].map((other) => `${other} ${mika}`),
  ]);

  const playerWith = (id: number) => found(players.find((player) => player.id === id));
  const playerCalled = (name: string | null) => found(players.find(({ username }) => username === name));
  const clanOf = (playerId: number) => clans.find(({ members }) => members.includes(playerId));
  const me = () => {
    if (session === undefined) throw new Refused(401, "not_logged_in");
    return playerWith(session);
  };
  const ownClan = () => found(clans.find(({ owner }) => owner === me().id));

  const inShort = ({ id, username, country, avatar_urls, privileges, user_title }: Player) => ({
    ...{ id, username, country, avatar_urls, privileges, user_title },
    username_aka: "",
    registered_on: "2021-03-04T05:06:07Z",
    latest_activity: "2026-11-12T13:14:15Z",
  });
  const friendshipWith = (playerId: number) => {
    const friend = friends.has(`${me().id} ${playerId}`);
    return { friend, mutual: friend && friends.has(`${playerId} ${me().id}`) };
  };
  const leaveClan = (playerId: number) => {
    const clan = found(clanOf(playerId));
    clan.members = clan.members.filter((member) => member !== playerId);
  };

  /** Players have most in osu!, a little with relax, and nothing with autopilot. */
  const scores = (query: URLSearchParams, first: number, count: number) =>
    Array.from({ length: { "0": count, "1": 2 }[query.get("rx") ?? ""] ?? 0 }, (_, index) => {
      const { beatmap, score, time } = makePlay(first + index);
      const id = scoreId(Number(query.get("id")), first + index);
      return { id, ...score, time, play_mode: 0, completed: 3, pinned: pinned.has(id), beatmap };
    });
  const historyOf = (query: URLSearchParams, data: object) =>
    Number(query.get("mode")) < 4 ? { status: "success", data } : { status: "error" };

  const settings = () => {
    const { id, username, user_title, favourite_mode, accent_colour } = me();
    const { custom_badge, may_have_custom_badge } = me();
    return {
      ...{ id, username, user_title, favourite_mode, accent_colour, email },
      ...{ custom_badge, may_have_custom_badge },
      eligible_titles: [premiumTitle],
      vanilla_pp_leaderboards: false,
      leaderboard_size: null,
    };
  };

  const reads: Record<string, (query: URLSearchParams) => object> = {
    "/session": () => {
      if (session === undefined) return { user: null };
      const { id, username, country, avatar_urls, privileges, favourite_mode } = me();
      const clan = clanOf(id);
      const user = {
        ...{ id, username, country, avatar_urls, privileges, favourite_mode },
        clan_id: clan?.id ?? 0,
        owns_clan: clan?.owner === id,
        may_have_userpage: true,
        has_free_username_change: true,
      };
      return { user };
    },
    "/website": () => ({
      website_maintenance: false,
      game_maintenance: false,
      alert: 'Applications are open! Read more on our <a href="/discord">Discord server</a>.',
      homepage_alert: 'We are looking for nominators. Ask on our <a href="/discord">Discord server</a>.',
      clan_creation_open: true,
      patcher_available: true,
      captcha_site_key: "",
    }),
    "/homepage": () => ({
      players: 109_486,
      scores: 162_182_736,
      beatmaps: 280_939,
      hours_played: null,
      trending_beatmaps: Array.from({ length: 10 }, (_, index) => ({
        ...makePlay(index).beatmap,
        play_count: 1000 - index,
      })),
    }),
    "/homepage/activity": (query) => {
      const autopilot = query.get("rx") === "2";
      const plays = (autopilot ? players.slice(10, 20) : players.slice(0, 10)).map(
        ({ id, username, country, avatar_urls }, index) => {
          const { beatmap, score, time } = makePlay(index);
          const { pp, mods, accuracy } = score;
          return {
            userid: id,
            username,
            country,
            avatar_urls,
            ...beatmap,
            pp: Math.round(pp),
            mods,
            accuracy,
            time,
          };
        },
      );
      return {
        // Autopilot's are so long that they're all the same in JavaScript.
        first_places: plays.map(({ time, ...play }, id) => ({
          ...play,
          scoreid: autopilot ? 2 ** 62 : id,
          score_time: time,
        })),
        high_pp: plays.toReversed().map((play, id) => ({ ...play, id: autopilot ? 2 ** 62 : id })),
      };
    },
    "/leaderboard": (query) => {
      const byScore = query.get("sort") === "score";
      // As if everybody came from the country that's asked for. A shorter list would move what's below it.
      const country = query.get("country")?.toUpperCase();
      const users = players.map((player, index) => ({
        ...inShort(player),
        country: country ?? player.country,
        chosen_mode: statistics(index + 1),
        // One stayed, the next went up, the next went down, the next is new, and so on.
        rank_30_days_ago: byScore ? null : ([index + 1, index + 4, index, null][index % 4] ?? null),
      }));
      // By pp, as they are, or by score if it's asked for, as the real one does.
      const sorted = byScore
        ? users.toSorted((a, b) => b.chosen_mode.ranked_score - a.chosen_mode.ranked_score)
        : users;
      return { users: pageOf(sorted, query) };
    },
    "/leaderboard/mania": (query) => {
      const country = query.get("country")?.toUpperCase();
      // Those with 7 keys are the other way round.
      const sorted = query.get("keys") === "7" ? players.toReversed() : players;
      const users = sorted.map((player, index) => {
        const { pp, accuracy } = statistics(index + 1);
        return { ...inShort(player), country: country ?? player.country, pp, accuracy };
      });
      return { users: pageOf(users, query) ?? [] };
    },
    "/leaderboard/countries": () => ({ countries }),
    "/beatmapset": (query) => {
      const id = Number(query.get("beatmap_id"));
      found(beatmapset.difficulties.find(({ beatmap_id }) => beatmap_id === id));
      return beatmapset;
    },
    "/beatmap_tags": (query) => ({ tags: query.get("mode") === "3" ? maniaTags : tags }),
    "/beatmapsets/search": (query) => {
      // Half of them have the same status on osu!, and one has two there. Nobody knows when the last ones were nominated, or how hard they are.
      const mods = Number(query.get("mods") ?? 0);
      const sets = Array.from({ length: 80 }, (_, index) => {
        const nominated = index % 2 === 0;
        const stars = 1 + (index % 10);
        const { beatmap, time } = makePlay(index);
        const status = ([2, 5, 3] as const)[index % 3] ?? 2;
        return {
          id: 5000 + index,
          ...{
            artist: beatmapset.artist,
            title: `Night Song ${index}`,
            creator: index === 6 ? "" : "Nobody 5",
          },
          keys: 4 + (index % 7),
          play_count: index * 100 * (1 + (index % 20)),
          nominated_by: nominated ? { id: ren, username: "[ Ren ]" } : null,
          nominated_at: nominated && index < 70 ? time : null,
          difficulties: Array.from({ length: 1 + (index % 20) }, (_, number) => ({
            ...{ beatmap_id: beatmap.beatmap_id + number, name: `Extra ${number}` },
            stars: index < 70 ? stars + number / 20 : null,
            status,
            osu_status: nominated ? (index === 6 ? -1 : index === 8 && number > 0 ? 5 : 0) : status,
            ...{ bpm: 180, hit_length: 95 },
          })),
          pick: {
            beatmap_id: beatmap.beatmap_id,
            // Without a choice, the last ones are played with HDDT.
            mods: query.has("mods") || index < 40 ? mods : 72,
            pp: status === 5 || index >= 70 ? null : 100 + index * 10,
            stars: index < 70 ? stars + 0.5 : null,
            popularity: (80 - index) / 1000,
            tags: tags.slice(index % 5).map(({ id, name }, place) => ({ id, name, votes: 9 - place })),
          },
        };
      });
      const words = (query.get("q") ?? "").toLowerCase().split(" ");
      const between = (value: number | null, name: string) =>
        (value ?? 0) >= Number(query.get(`min_${name}`) ?? 0) &&
        (value ?? 0) <= Number(query.get(`max_${name}`) ?? Infinity);
      const wantedTags = (query.get("tags") ?? "").split(",").filter(Boolean).map(Number);
      const fitting = sets.filter(
        ({ title, nominated_by, difficulties, pick, keys }) =>
          words.every((word) => title.toLowerCase().includes(word)) &&
          (query.get("status") === "loved") === (difficulties[0]?.status === 5) &&
          (nominated_by !== null || !query.has("only_akatsuki")) &&
          (!query.has("keys") || keys === Number(query.get("keys"))) &&
          difficulties.some(({ stars }) => between(stars, "stars")) &&
          between(pick.pp, "pp") &&
          wantedTags.every((wanted) => pick.tags.some(({ id }) => id === wanted)),
      );
      const shownUntilHere = Number(query.get("p") ?? 1) * Number(query.get("l") ?? 50);
      return { has_more: shownUntilHere < fitting.length, beatmapsets: pageOf(fitting, query) ?? [] };
    },
    "/scores": (query) => ({
      // Nobody has played the difficulty for taiko.
      scores: players
        .slice(0, query.get("b") === "7000006" ? 0 : query.get("relax") === "2" ? 3 : 50)
        .map((player, index) => {
          const { score, time } = makePlay(index);
          return { id: String(700_000 + index), ...score, time, user: inShort(player) };
        }),
    }),
    "/scores/top": (query) => {
      // As many as the real one has at most, and none with a mod that nobody played with.
      const plays = Array.from({ length: 500 }, (_, index) => {
        const { beatmap, score, time } = makePlay(index % 60);
        const user = inShort(players[index % players.length] ?? playerWith(mika));
        const pp = 1234.5 - index;

        return {
          ...{
            id: String(900_000 + index),
            ...score,
            pp,
            time,
            play_mode: Number(query.get("mode")),
            completed: 3,
            pinned: false,
          },
          ...{ beatmap, user },
        };
      });
      const mods = query.get("mods");
      // Nightcore counts as Double Time.
      const wanted = plays.filter((play) => mods === null || (play.mods & ~512) === Number(mods));
      return { scores: pageOf(wanted, query) ?? [] };
    },
    "/match": (query) => {
      const id = Number(query.get("id"));
      if (id !== 1) throw new Refused(404, "not_found");
      const after = Number(query.get("after") ?? 0);
      return {
        match: {
          id,
          name: "Mika's night shift",
          start_time: "2026-10-01T10:01:00Z",
          end_time: "2026-10-01T10:08:00Z",
        },
        events: matchEvents(players.slice(0, 6)).filter((event) => event.id > after),
        first_event_id: 1,
        latest_event_id: 8,
        current_game_id: null,
      };
    },
    "/badges/members": (query) => ({
      members: query.get("id") === "42" ? null : players.slice(0, 5).map(inShort),
    }),
    "/clans/stats/first": (query) => {
      const listed = clans.map(({ id, name, tag }) => ({ clan: id, name, tag, count: 3000 - id }));
      return { clans: pageOf(listed, query) };
    },
    "/clans/stats/all": (query) => {
      const listed = clans.map(({ id, name, tag }) => ({ id, name, tag, chosen_mode: statistics(id) }));
      return { clans: pageOf(listed, query) };
    },
    "/clans/stats": (query) => {
      const { id, name, tag } = found(clans.find((clan) => String(clan.id) === query.get("id")));
      return { clan: { id, name, tag, chosen_mode: statistics(id) } };
    },
    "/clans/members": (query) => {
      const { id, name, tag, description, icon, background_urls, owner, status, members } = found(
        clans.find((clan) => String(clan.id) === query.get("id") || clan.name === query.get("name")),
      );
      return {
        clan: {
          ...{ id, name, tag, description, icon, background_urls, owner, status },
          members: members.map((member) => inShort(playerWith(member))),
        },
      };
    },
    "/clans/members/stats": (query) => {
      const { members } = found(clans.find((clan) => String(clan.id) === query.get("id")));
      return {
        members: members.map((member, index) => {
          const { id, username, country, avatar_urls } = playerWith(member);
          const chosen_mode = query.get("rx") === "2" ? noStatistics : statistics(7 + 3000 * index);
          return { id, username, country, avatar_urls, chosen_mode };
        }),
      };
    },
    "/clans/scores/best": (query) => {
      const { members } = found(clans.find((clan) => String(clan.id) === query.get("id")));
      const best = members.flatMap((member, index) => {
        const { id, username, avatar_urls } = playerWith(member);
        const ofMember = new URLSearchParams({ id: String(id), rx: query.get("rx") ?? "" });
        return scores(ofMember, index, 1).map((score) => ({ ...score, user: { id, username, avatar_urls } }));
      });
      return { scores: pageOf(best, query) };
    },
    "/clans/self": () => ({ clan: clans.find(({ owner }) => owner === me().id) ?? null }),
    "/users": (query) => inShort(playerCalled(query.get("name"))),
    "/users/whatid": (query) => ({ id: playerCalled(query.get("name")).id }),
    "/users/lookup": (query) => {
      const name = query.get("name")?.toLowerCase() ?? "";
      const users = players.filter(({ username }) => username.toLowerCase().includes(name));
      return {
        users: users.slice(0, 25).map(({ id, username, avatar_urls }) => ({ id, username, avatar_urls })),
      };
    },
    "/users/full": (query) => {
      const player = playerWith(Number(query.get("id")));
      const { id, favourite_mode, background, custom_badge } = player;
      const { accent_colour, akatsuki_plus_months } = player;
      const clan = clanOf(id);
      return {
        ...inShort(player),
        ...{ favourite_mode, background, accent_colour, akatsuki_plus_months },
        stats: [
          {
            std: statistics(7),
            taiko: statistics(42),
            ctb: noStatistics,
            mania: { ...noStatistics, playtime: 2755 },
          },
          { std: statistics(123), taiko: noStatistics, ctb: noStatistics, mania: noStatistics },
          { std: noStatistics, taiko: noStatistics, ctb: noStatistics, mania: noStatistics },
        ],
        mania_key_ranks: [
          { key_count: 4, global_rank: 1234, country_rank: 56 },
          { key_count: 7, global_rank: 78, country_rank: 9 },
        ],
        badges: [
          { id: 67, name: "Night Shift", icon: "fa-gavel", colour: "#41f8d5" },
          ...(akatsuki_plus_months
            ? [{ id: 59, name: "Akatsuki+", icon: "fa-heart", colour: "#c940fd" }]
            : []),
        ],
        custom_badge: custom_badge.show ? custom_badge : null,
        tbadges: null,
        clan: clan ? { id: clan.id, name: clan.name, tag: clan.tag } : { id: 0, name: "", tag: "" },
        followers: [...friends].filter((pair) => pair.endsWith(` ${id}`)).length,
        silence_info: { reason: "", end: "1970-01-01T00:00:00Z" },
      };
    },
    "/users/userpage": (query) => {
      const { userpage } = playerWith(Number(query.get("id")));
      return { userpage, userpage_compiled: userpage && `<div class="bbcode-container">${userpage}</div>` };
    },
    "/users/scores/pinned": (query) => ({
      scores: pageOfScores(
        scores(query, 0, 100).filter((score) => score.pinned),
        query,
      ),
    }),
    "/users/scores/best": (query) => ({ scores: pageOfScores(scores(query, 0, 25), query) }),
    "/users/scores/first": (query) => ({ total: 12, scores: pageOfScores(scores(query, 40, 12), query) }),
    "/users/scores/recent": (query) => ({ scores: pageOfScores(scores(query, 60, 3), query) }),
    "/users/most_played": (query) => {
      const played = scores(query, 80, 12).map(({ beatmap }, index) => ({ playcount: 99 - index, beatmap }));
      return { most_played_beatmaps: pageOf(played, query) };
    },
    "/users/achievements": (query) => ({
      achievements: achievements.filter(({ achieved }) => achieved || query.has("all")),
    }),
    "/users/dans": () => ({
      dans: [
        { ladder: "4k", level: 18, name: "Epsilon", symbol: "ε", granted: false },
        { ladder: "7k", level: 13, name: "Azimuth", symbol: "ψ", granted: true },
        { ladder: "7k_ln", level: 12, name: "Gamma", symbol: "γ", granted: false },
      ],
    }),
    "/users/beatmap_status_changes": (query) => {
      if (![mika, ren].includes(Number(query.get("id")))) return { counts: [], changes: [] };
      const changes = Array.from({ length: 12 }, (_, index) => {
        const { beatmap, time } = makePlay(100 + index);
        const { beatmap_id, song_name } = beatmap;
        return {
          ...{ beatmapset_id: 5000 + index, beatmap_id, song_name, difficulties: 1 + (index % 3) },
          status: [2, 5, 0][index % 3],
          changed_at: index < 9 ? time : null,
        };
      });
      const counts = [0, 2, 5].map((status) => ({ status, beatmapsets: 4 }));
      return { counts, changes: pageOf(changes, query) ?? [] };
    },
    "/profile-history/rank": (query) => historyOf(query, { captures: history }),
    "/profile-history/pp": (query) => historyOf(query, { captures: history }),
    "/profile-history/peak-rank": (query) =>
      historyOf(query, { rank: 5, captured_at: "2026-02-22T22:32:11" }),
    "/friends": (query) => {
      const listed = players
        .filter(({ id }) => friendshipWith(id).friend)
        .map((player) => ({ ...inShort(player), is_mutual: friendshipWith(player.id).mutual }));
      return { friends: pageOf(listed, query) };
    },
    "/followers": (query) => {
      const { id } = me();
      const listed = players.filter(
        (player) => friends.has(`${player.id} ${id}`) && !friendshipWith(player.id).friend,
      );
      return { followers: pageOf(listed.map(inShort), query) };
    },
    "/friends/with": (query) => friendshipWith(Number(query.get("id"))),
    "/users/self/settings": settings,
    "/users/self/connections": () => ({ discord, twitch: null, osu: null }),
    "/users/self/donor_info": () => ({
      has_donor: true,
      has_premium: me().id === mika,
      expiration: "2027-05-06T07:08:09Z",
      paypal_email: "donations@example.com",
    }),
    "/registration": () => ({ open: true, key_needed: false, has_account: hasAccount }),
    "/registration/verification": (query) => {
      const id = Number(query.get("user_id"));
      if (id !== nobody && id !== newcomer) throw new Refused(403, "not_yours");
      return { username: "Newcomer", verified: id === nobody, allowed: true };
    },
    "/password-recovery": (query) => {
      if (query.get("key") !== "right") throw new Refused(404, "unknown_key");
      return { username: "Mika" };
    },
    // These two are from the game's server.
    "/onlineUsers": () => ({ status: 200, result: 85 }),
    "/isOnline": (query) => ({ status: 200, result: query.get("id") === String(mika) }),
  };

  const writes: Record<string, (changes: Changes) => object | undefined> = {
    "/session": () => {
      session = mika;
      return undefined;
    },
    "/session/delete": () => {
      session = undefined;
      return undefined;
    },
    "/registration": () => {
      hasAccount = true;
      return { user_id: nobody };
    },
    "/password-recovery": () => undefined,
    "/password-recovery/finish": () => {
      session = undefined;
      return undefined;
    },
    "/users/self/settings": ({ favourite_mode, custom_badge, user_title, accent_colour }) => {
      const player = me();
      Object.assign(player, { favourite_mode, user_title: user_title ? premiumTitle : noTitle });
      player.accent_colour = accent_colour ?? player.accent_colour;
      Object.assign(player.custom_badge, custom_badge);
      return settings();
    },
    "/users/self/credentials": (changes) => {
      // An empty one means that it stays the same.
      if (changes.email) email = changes.email;
      return undefined;
    },
    "/users/self/username": ({ username }) => void Object.assign(me(), { username }),
    "/users/self/irc-token": () => ({ token: "made-up-token" }),
    "/users/self/data": () => undefined,
    "/users/self/avatar": () => void Object.assign(me(), { avatar_urls: avatarUrls("new") }),
    "/users/self/background": ({ colour }) =>
      void Object.assign(me(), { background: colour ? { colour, urls: null } : null }),
    "/users/self/background/image": () =>
      void Object.assign(me(), { background: { colour: "", urls: backgroundUrls("new") } }),
    "/users/self/userpage": ({ data: userpage }) => void Object.assign(me(), { userpage }),
    "/userpage/preview": ({ text: html }) => ({ html }),
    "/users/self/connections/unlink-discord": () => {
      discord = null;
      return undefined;
    },
    "/users/scores/pin": ({ id }) => void pinned.add(String(id)),
    "/users/scores/unpin": ({ id }) => void pinned.delete(String(id)),
    "/friends/add": ({ user = 0 }) => {
      friends.add(`${me().id} ${user}`);
      return friendshipWith(user);
    },
    "/friends/del": ({ user = 0 }) => {
      friends.delete(`${me().id} ${user}`);
      return friendshipWith(user);
    },
    "/clans/join": ({ id, invite }) => {
      const clan = found(clans.find((other) => other.id === id || other.invite === invite));
      clan.members.push(me().id);
      return { clan: { name: clan.name } };
    },
    "/clans/leave": ({ clan_id, disband }) => {
      const { id } = me();
      const owned = clans.findIndex(({ owner }) => owner === id);
      if (clanOf(id)?.id !== clan_id || disband !== (owned !== -1)) throw new Refused(409, "clan_changed");
      if (disband) clans.splice(owned, 1);
      else leaveClan(id);
      return undefined;
    },
    "/clans/create": ({ name = "", tag = "", description = "" }) => {
      const { id: owner } = me();
      const id = clans.length + 1;
      const rest = { owner, status: 0, background_urls: null, invite: "", members: [owner] };
      clans.push({ id, name, tag, description, icon: "", ...rest });
      return { clan_id: id };
    },
    "/clans/settings": ({ name, tag, desc: description, status }) =>
      void Object.assign(ownClan(), { name, tag, description, status }),
    "/clans/self/icon": () =>
      void Object.assign(ownClan(), { icon: "https://media.akatsuki.gg/uploads/new/256.webp" }),
    "/clans/self/icon/delete": () => void Object.assign(ownClan(), { icon: "" }),
    "/clans/self/background": () => void Object.assign(ownClan(), { background_urls: backgroundUrls("new") }),
    "/clans/self/background/delete": () => void Object.assign(ownClan(), { background_urls: null }),
    "/clans/invite": () => void Object.assign(ownClan(), { invite: "qrstuvwx" }),
    "/clans/kick": ({ user = 0 }) => {
      leaveClan(user);
      return undefined;
    },
    "/clans/transfer-ownership": ({ new_owner_user_id: owner }) => void Object.assign(ownClan(), { owner }),
  };

  const answer = async (request: Request, path: string, query: URLSearchParams) => {
    if (request.method === "GET") return reads[path]?.(query);
    const write = writes[path];
    if (!write) return undefined;
    const isJson = request.headers.get("content-type") === "application/json";
    const changes = isJson ? ((await request.json()) as Changes) : {};
    return { message: "Done.", ...write(changes) };
  };

  return async (request) => {
    const { pathname, searchParams } = new URL(request.url);
    try {
      const body = await answer(request, pathname.replace("/api/v1", ""), searchParams);
      return body ? Response.json({ code: 200, ...body }) : null;
    } catch (error) {
      if (!(error instanceof Refused)) throw error;
      const { status, message: reason } = error;
      return Response.json({ code: status, message: "No.", reason }, { status });
    }
  };
};
