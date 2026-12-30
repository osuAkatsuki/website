// Players, clans and music that don't exist, with the fields that the real ones have in the answers of the API.

interface Urls {
  small: string;
  large: string;
}

export interface Player {
  id: number;
  username: string;
  country: string;
  avatar_urls: { small: string; large: string };
  privileges: number;
  favourite_mode: number;
  user_title: { id: string; title: string };
  custom_badge: { name: string; icon: string; colour: string; show: boolean };
  /** Staff can take the badge away. */
  may_have_custom_badge: boolean;
  background: { type: number; value: string; urls: Urls | null } | null;
  accent_colour: string;
  akatsuki_plus_months: number;
  userpage: string;
}

export interface Clan {
  id: number;
  name: string;
  tag: string;
  description: string;
  icon: string;
  owner: number;
  status: number;
  background_urls: Urls | null;
  invite: string;
  members: number[];
}

/** Can do everything that players can, and owns the clan Night Owls. */
export const mika = 9_000_001;
/** Is in that clan too, but has no privileges. */
export const ren = 9_000_002;
/** Has a name as wide as names can be. */
export const longName = 9_000_003;
/** Is in no clan. */
export const nobody = 9_000_010;
/** Has registered, but not logged in to the game yet. */
export const newcomer = 9_000_013;
/** Has Mika as a friend, but isn't one of hers. */
export const follower = 9_000_012;

/** Is a supporter whose badge staff took away. */
export const badgeless = 9_000_004;

export const countries = ["RU", "US", "PL", "DE", "FR", "GB", "BR", "VN", "ID", "JP", "UA", "CA", "PH", "MY"];

export const noTitle = { id: "", title: "" };
export const premiumTitle = { id: "premium", title: "AKATSUKI+" };

export const backgroundUrls = (uploadId: string): Urls => ({
  small: `https://media.akatsuki.gg/uploads/${uploadId}/1200.webp`,
  large: `https://media.akatsuki.gg/uploads/${uploadId}/2400.webp`,
});

export const avatarUrls = (uploadId: string) => ({
  small: `https://media.akatsuki.gg/uploads/${uploadId}/136.webp`,
  large: `https://media.akatsuki.gg/uploads/${uploadId}/256.webp`,
});

const makePlayer = (id: number, username: string, country = "DE"): Player => ({
  id,
  username,
  country,
  avatar_urls: avatarUrls(`of-${id}`),
  // Those of every account that can be used
  privileges: 3,
  favourite_mode: 0,
  user_title: noTitle,
  custom_badge: { name: "", icon: "", colour: "", show: false },
  may_have_custom_badge: true,
  background: null,
  accent_colour: "",
  akatsuki_plus_months: 0,
  userpage: "",
});

/** The leaderboard has a second page with them. */
export const makePlayers = (): Player[] => [
  {
    ...makePlayer(mika, "Mika", "JP"),
    // With those of supporters and Akatsuki+
    privileges: 3 | (1 << 2) | (1 << 23),
    user_title: premiumTitle,
    background: { type: 2, value: "#336699", urls: null },
    accent_colour: "#ff66aa",
    akatsuki_plus_months: 14,
    userpage: "I only play at night",
  },
  { ...makePlayer(ren, "[ Ren ]"), userpage: "I wake up when others sleep" },
  makePlayer(longName, "WWWWWWWWWWWWWWW"),
  { ...makePlayer(badgeless, "Badgeless"), privileges: 3 | (1 << 2), may_have_custom_badge: false },
  ...Array.from({ length: 60 }, (_, index) =>
    makePlayer(nobody + index, `Nobody ${index + 1}`, countries[index % countries.length]),
  ),
];

export const makeClans = (): Clan[] => [
  {
    id: 1,
    name: "Night Owls",
    tag: "OWL",
    description: "We are never awake before noon.",
    icon: "https://media.akatsuki.gg/uploads/owl/256.webp",
    owner: mika,
    status: 2,
    background_urls: backgroundUrls("owls-at-night"),
    invite: "abcdefgh",
    members: [mika, ren],
  },
  {
    id: 2,
    name: "Early Birds",
    tag: "早起き",
    // The database has a space where nothing was entered.
    description: " ",
    icon: "",
    owner: longName,
    status: 1,
    background_urls: null,
    invite: "ijklmnop",
    members: [longName],
  },
];

const difficultyNames = ["Easy", "Normal", "Hard", "Insane", "Nobody 7's extraordinarily difficult Extra"];

const difficulty = (index: number, name: string, mode: number) => ({
  beatmap_id: 7_000_001 + index,
  name,
  mode,
  stars: 1.5 + index * 1.234,
  bpm: 168,
  ar: 3 + index,
  od: 4 + index,
  cs: 4,
  hp: 5,
  length: 188,
  hit_length: 180,
  max_combo: 300 + index * 100,
  play_count: 1234 * index,
  pass_count: 321 * index,
  // osu! no longer has the second one, which was loved here.
  status: index === 1 ? 5 : 2,
  osu_status: index === 1 ? -1 : 2,
  nominated_by: index === 1 ? { id: ren, username: "[ Ren ]" } : null,
  nominated_at: index === 1 ? "2026-10-01T10:20:30Z" : null,
});

export const beatmapset = {
  id: 6_000_001,
  artist: "The Imaginary Band",
  // Nothing that somebody writes may become a part of the page.
  title: "Tom & Jerry </script><script>throw 1</script>",
  creator: "Nobody 5",
  source: "",
  has_video: false,
  updated_at: "2020-01-02T03:04:05Z",
  difficulties: [
    ...difficultyNames.map((name, index) => difficulty(index, name, 0)),
    // A set can have difficulties of other modes, whose leaderboards are only in their own.
    difficulty(difficultyNames.length, "Oni", 1),
  ],
};

/** The name of an artist that has nowhere to wrap, as some real ones do. */
const longWord = "Imaginary".repeat(6);

/** Some of osu!'s tags, the most common ones first */
export const tags = [
  { id: 15, name: "skillset/tech", description: "Tests uncommon skills.", beatmaps: 900 },
  { id: 19, name: "skillset/jumps", description: "Focuses heavily on jumps.", beatmaps: 800 },
  { id: 26, name: "skillset/streams", description: "Has long streams.", beatmaps: 400 },
  { id: 34, name: "skillset/alt", description: "Is played with alternating fingers.", beatmaps: 300 },
  { id: 30, name: "skillset/reading", description: "Is hard to read.", beatmaps: 200 },
  { id: 33, name: "skillset/precision", description: "Has tiny circles.", beatmaps: 100 },
  { id: 52, name: "aim/cross-screen", description: "Has jumps from edge to edge.", beatmaps: 40 },
  { id: 60, name: "meta/marathon", description: "Takes more than five minutes.", beatmaps: 7 },
];

export const maniaTags = [
  { id: 15, name: "skillset/tech", description: "Tests uncommon skills.", beatmaps: 90 },
  { id: 70, name: "style/jumpstream", description: "Has streams with jumps.", beatmaps: 80 },
  { id: 71, name: "style/chordjack", description: "Repeats chords.", beatmaps: 70 },
  { id: 72, name: "skillset/speedjack", description: "Repeats notes fast.", beatmaps: 60 },
  { id: 73, name: "streams/stamina", description: "Hardly has breaks.", beatmaps: 50 },
  { id: 74, name: "style/LN coordination", description: "Holds and hits at once.", beatmaps: 40 },
];

/** Returns something that was played, and how. Each number stands for another song. */
export const makePlay = (index: number) => {
  const title = index === 0 ? beatmapset.title : `Night Song ${index}`;
  const beatmap = {
    beatmap_id: 7_000_001 + index,
    beatmapset_id: beatmapset.id,
    song_name: `${index === 4 ? longWord : beatmapset.artist} - ${title} [Insane]`,
    max_combo: 500,
  };
  const score = {
    score: 1_000_000 - index * 1234,
    pp: 456.789 - index,
    accuracy: 99.5 - index / 10,
    max_combo: 300 - index,
    full_combo: index % 3 === 0,
    // Nothing, Hidden, Hard Rock, Double Time and Nightcore, some of them together
    mods: [0, 8, 24, 72, 584][index % 5] ?? 0,
    count_300: 200 - index,
    count_100: index,
    count_50: 0,
    count_geki: 50,
    count_katu: 3,
    count_miss: index % 3,
  };
  return { beatmap, score, time: `2026-10-${28 - (index % 18)}T10:20:30Z` };
};

export const statistics = (seed: number) => ({
  ranked_score: 12_345_678 * seed,
  total_score: 123_456_789 * seed,
  playcount: 4321 * seed,
  playtime: 98_765 * seed,
  replays_watched: 12,
  total_hits: 345_678,
  level: 87.65,
  accuracy: 98.765,
  pp: 12_000 - seed,
  global_leaderboard_rank: seed,
  country_leaderboard_rank: seed,
  max_combo: 1234,
  grades: { xh_count: 1, x_count: 2, sh_count: 3, s_count: 4, a_count: 5 },
});

/** What somebody has in a mode that they haven't played yet. */
export const noStatistics = {
  ...statistics(0),
  level: 1,
  accuracy: 0,
  pp: 0,
  global_leaderboard_rank: null,
  country_leaderboard_rank: null,
};

/** The country's rank wasn't recorded at first. */
export const history = Array.from({ length: 90 }, (_, day) => ({
  captured_at: new Date(Date.UTC(2026, 8, 1 + day)).toISOString().slice(0, 19),
  overall: 7000 - day * 10,
  country: day < 5 ? null : 20,
  pp: 9000 + day * 10,
}));

export const achievements = Array.from({ length: 40 }, (_, index) => ({
  id: index + 1,
  name: index === 0 ? "Rising Star" : `Medal ${index}`,
  description: "Can't go forward without the first steps.",
  icon: "osu-skill-pass-1",
  mode: 0,
  achieved: index % 4 !== 3,
}));

/** A game of two teams, and what happened around it. */
export const matchEvents = (players: readonly Player[]) => {
  const event = (id: number, type: string, user?: Player, game: object | null = null) => ({
    id,
    type,
    timestamp: `2026-10-01T10:0${id}:00Z`,
    user: user ? { id: user.id, username: user.username, country: null } : null,
    game,
  });
  const game = {
    id: 1,
    beatmap: {
      id: 7_000_001,
      beatmapset_id: beatmapset.id,
      artist: beatmapset.artist,
      title: beatmapset.title,
      version: "Easy",
    },
    mode: 0,
    mods: 64,
    scoring_type: 0,
    team_type: 2,
    start_time: "2026-10-01T10:03:00Z",
    end_time: "2026-10-01T10:06:00Z",
    scores: players.map(({ id, username, country }, index) => ({
      id: 100 + index,
      user: { id, username, country },
      team: 1 + (index % 2),
      passed: index !== 3,
      ...makePlay(index).score,
    })),
  };
  return [
    event(1, "MATCH_CREATION", players[0]),
    event(2, "MATCH_USER_JOIN", players[1]),
    event(3, "MATCH_GAME_PLAYTHOUGH", undefined, game),
    event(7, "MATCH_USER_LEFT", players[1]),
    event(8, "MATCH_DISBAND"),
  ];
};
