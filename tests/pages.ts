// All pages of the website, for the tests of whole pages and those in a browser. Types make sure that no route is missing.
import type { Values } from "#/i18n/translate";
import type { FileRouteTypes } from "#/routeTree.gen";
import { mika, newcomer, nobody, ren } from "./api/data.ts";

/** Texts are in English, as in the code. In other languages, the tests look for their translations. */
export interface Page {
  /** Where it is, if its route has parameters. */
  address?: string;
  /** What's before "- Akatsuki". Pages without it are only called "Akatsuki". */
  title?: string;
  values?: Values;
  /** What's on it for visitors who aren't logged in. If it's missing, they have to log in first. */
  guests?: readonly string[];
  /** What's on it for players. If it's missing, it isn't for them. */
  players?: readonly string[];
  /**
   * What it asks the API for without waiting, and something that's only there with the answer. If one of them fails, only
   * this part is missing. If anything else that it asks for fails, there is no page.
   */
  parts?: Readonly<Record<string, string>>;
  /** The address of something that doesn't exist, and the title that says so. */
  missing?: { address: string; title: string };
}

/** An address that only leads to another one. */
export interface Redirect {
  address?: string;
  leadsTo: string;
  /** Browsers remember it. */
  forever?: boolean;
  /** Visitors who aren't logged in have to do that first. */
  onlyPlayers?: boolean;
}

type Entry = Page | Redirect;

const everybody = (...texts: string[]) => ({ guests: texts, players: texts });

/** What the leaderboards show without a mode in the address, to visitors and to Mika, whose favourite mode it is. */
const vanilla = { mode: "Vanilla" };

const profileParts = {
  "/profile-history/rank": "Up 300 in 30 days",
  "/profile-history/pp": "+300pp in 30 days",
  "/profile-history/peak-rank": "Best ever #5, Feb 2026",
  "/users/userpage": "bbcode-container",
  "/users/scores/pinned": "profile-pinned",
  "/users/scores/best": "Night Song 9",
  "/users/scores/first": 'choice-count">12<',
  "/users/beatmap_status_changes": "Nominations",
  "/users/achievements": "Rising Star",
};

const routes: Record<Exclude<FileRouteTypes["to"], "/_health" | "/sitemap.xml">, Entry | Entry[]> = {
  "/": {
    title: "Relax and Autopilot private server",
    ...everybody("Trending This Week", "109,486", "online-count"),
    parts: { "/homepage/activity": "activity-item", "/leaderboard": "top-player-pp" },
  },
  "/about": { leadsTo: "/team", forever: true },
  "/b/$beatmapId": [
    {
      address: "/b/7000002",
      title: "The Imaginary Band - Tom & Jerry </script><script>throw 1</script>",
      ...everybody("Circle Size", "Nobody 5"),
      parts: { "/scores": "WWWWWWWWWWWWWWW" },
      missing: { address: "/b/1", title: "Beatmap not found." },
    },
    {
      address: "/b/7000006",
      title: "The Imaginary Band - Tom & Jerry </script><script>throw 1</script>",
      ...everybody("Oni"),
      parts: { "/scores": "Be the first to set a score!" },
    },
  ],
  "/beatmaps": [
    {
      title: "Beatmaps",
      ...everybody("Only on Akatsuki"),
      parts: { "/beatmapsets/search": "Night Song 12", "/beatmap_tags": "Has tiny circles." },
    },
    {
      address: "/beatmaps?mods=HDDT&tags=15-34&minpp=200&q=song%201&max=8&maxlength=120&sort=match",
      title: "Beatmaps",
      ...everybody("8.0★", "2:00", "Best match"),
      parts: { "/beatmapsets/search": "250pp", "/beatmap_tags": "Has tiny circles." },
    },
    {
      address: "/beatmaps?status=loved&q=song%201&min=2",
      title: "Beatmaps",
      ...everybody("2.0★"),
      parts: { "/beatmapsets/search": "Night Song 13", "/beatmap_tags": "Has tiny circles." },
    },
    {
      address: "/beatmaps?q=daylight",
      title: "Beatmaps",
      ...everybody("Most farmed"),
      parts: { "/beatmapsets/search": "No beatmaps found.", "/beatmap_tags": "Has tiny circles." },
    },
    {
      address: "/beatmaps?mode=3&keys=7",
      title: "Beatmaps",
      ...everybody("4K", "7K", "10K"),
      parts: { "/beatmapsets/search": "Night Song 3", "/beatmap_tags": "Tests uncommon skills." },
    },
    { address: "/beatmaps?max=11", leadsTo: "/beatmaps" },
    { address: "/beatmaps?mode=3&keys=3", leadsTo: "/beatmaps?mode=3" },
  ],
  "/c/$clan": [
    {
      address: "/c/1",
      title: "{{ clan }}'s Clan Page",
      values: { clan: "Night Owls" },
      ...everybody("We are never awake before noon.", "[ Ren ]"),
      parts: {
        "/clans/stats": "12,345,678",
        "/clans/members/stats": "clan-member-pp",
        "/clans/scores/best": "clan-play-pp",
      },
      missing: { address: "/c/77", title: "Clan not found" },
    },
    { address: "/c/Early%20Birds?rx=1", leadsTo: "/c/2?rx=1" },
  ],
  "/clans": [
    { address: "/clans?mode=1&sort=pp", leadsTo: "/leaderboard?of=clans&mode=1&sort=pp", forever: true },
    // Only what the leaderboard knows goes with it.
    { address: "/clans?of=players&utm_source=x&rx=1", leadsTo: "/leaderboard?of=clans&rx=1", forever: true },
  ],
  "/clans/create": {
    title: "Create Clan",
    players: ["You're already in a Clan."],
  },
  "/doc": { title: "Documentation", ...everybody("/doc/connection_guide") },
  "/doc/$slug": [
    {
      // In English, also for those who have another language. Its title isn't in the translations.
      address: "/doc/tos?lang=en",
      title: "Terms of Service",
      ...everybody("Absolutely no botting, cheating, or hacking."),
      missing: { address: "/doc/nothing", title: "Documentation file not found!" },
    },
    {
      address: "/doc/tablet_filters?lang=en",
      title: "Tablet Filters",
      ...everybody("See the list of tablet filters"),
    },
    { address: "/doc/9", leadsTo: "/doc/tos", forever: true },
  ],
  "/followers": { title: "Followers", players: ["Nobody 3", "Mutual"] },
  "/friends": { title: "Friends", players: ["[ Ren ]", "Unmutual"] },
  "/irc": { title: "IRC token", players: ["Generate a new token!"] },
  "/leaderboard": [
    {
      title: "{{ mode }} leaderboard",
      values: vanilla,
      ...everybody("Autopilot", "All countries"),
      parts: { "/leaderboard": "Nobody 40" },
    },
    // The server can name it otherwise than the browser, which says "Palestine".
    {
      address: "/leaderboard?country=ps",
      title: "{{ mode }} leaderboard",
      values: vanilla,
      // Its flag, which the country's button shows.
      ...everybody("1f1f5-1f1f8.svg"),
      parts: { "/leaderboard": "Nobody 40" },
    },
    { address: "/leaderboard?country=xx", leadsTo: "/leaderboard" },
    {
      address: "/leaderboard?rx=1",
      title: "{{ mode }} leaderboard",
      values: { mode: "Relax" },
      ...everybody("Allowed tablet filters"),
      parts: { "/leaderboard": "Nobody 40" },
    },
    {
      address: "/leaderboard?mode=3&keys=4",
      title: "{{ mode }} leaderboard",
      values: { mode: "Mania Vanilla" },
      ...everybody("4K", "7K"),
      parts: { "/leaderboard/mania": "Nobody 40" },
    },
    { address: "/leaderboard?mode=3&keys=5", leadsTo: "/leaderboard?mode=3" },
    {
      address: "/leaderboard?of=clans",
      title: "{{ mode }} clan leaderboard",
      values: vanilla,
      ...everybody("Ranked by"),
      parts: { "/clans/stats/first": "Early Birds" },
    },
    {
      address: "/leaderboard?of=clans&sort=pp",
      title: "{{ mode }} clan leaderboard",
      values: vanilla,
      ...everybody("Ranked by"),
      parts: { "/clans/stats/all": "早起き" },
    },
    { address: "/leaderboard?of=plays&mods=HDX", leadsTo: "/leaderboard?of=plays" },
    {
      address: "/leaderboard?of=plays&mods=HDDT",
      title: "{{ mode }} top plays",
      values: vanilla,
      ...everybody("No mods"),
      parts: { "/scores/top": "Night Song 3" },
    },
  ],
  "/link-{$service}": [{ address: "/link-discord", leadsTo: "/api/v1/discord/link", onlyPlayers: true }],
  "/login": {
    title: "Log in",
    guests: ["Username (or email)"],
  },
  "/logout": { title: "Log out", guests: ["You're already logged out!"], players: ["btn-primary"] },
  "/matches/$matchId": {
    address: "/matches/1",
    title: "Mika's night shift",
    ...everybody("the match was disbanded", "998,766"),
    missing: { address: "/matches/2", title: "Match not found." },
  },
  "/patcher": { title: "Akatsuki Patcher", ...everybody("Download for Windows") },
  "/premium": {
    title: "Akatsuki+ Membership",
    guests: ["Akatsuki is (unfortunately) not cheap to run"],
    players: ["donations@example.com"],
  },
  "/pwreset": {
    title: "Reset password",
    guests: ["Username or Email Address"],
  },
  "/pwreset/continue": {
    address: "/pwreset/continue?k=right",
    title: "Reset password",
    ...everybody("Mika"),
  },
  "/register": { title: "Register", guests: ["Confirm Password"] },
  "/register/verify": {
    address: `/register/verify?u=${newcomer}`,
    title: "One step left",
    guests: ["Waiting for you in the game. This page goes on by itself.", "-devserver akatsuki.gg"],
  },
  "/register/welcome": [
    {
      address: `/register/welcome?u=${nobody}`,
      title: "Welcome to Akatsuki, {{ player }}!",
      values: { player: "Newcomer" },
      guests: ["Something to play first", "Allowed tablet filters"],
    },
  ],
  "/rx/u/$user": { address: `/rx/u/${ren}`, leadsTo: `/u/${ren}?rx=1`, forever: true },
  "/settings": { title: "Settings", players: ["mika@example.com", "Favourite mode"] },
  "/settings/avatar": { title: "Avatar", players: ["Open File"] },
  "/settings/clansettings": { title: "Clan Settings", players: ["Transfer Ownership", "[ Ren ]"] },
  "/settings/connections": { title: "Connections", players: ["Verify your official osu! identity."] },
  "/settings/data": { title: "Your data", players: ["Download your data"] },
  "/settings/discord": { leadsTo: "/settings/connections", onlyPlayers: true },
  "/settings/password": { title: "Email & Password", players: ["Current password"] },
  "/settings/profbackground": { title: "Profile background", players: ["Solid colour"] },
  "/settings/username": { title: "Change Username", players: ["Username"] },
  "/settings/userpage": { title: "Userpage", players: ["I only play at night"] },
  "/team": { title: "Team", ...everybody("Directors", "[ Ren ]") },
  "/terms": { leadsTo: "/doc/tos", forever: true },
  "/u/$user": [
    {
      address: `/u/${ren}`,
      title: "{{ player }}'s profile",
      values: { player: "[ Ren ]" },
      // Ren is offline, so it says when they were last seen.
      ...everybody("864,197,523", "Night Owls", 'class="online-status"'),
      parts: { ...profileParts, "/friends/with": "Unmutual friend" },
      missing: { address: "/u/77", title: "User not found" },
    },
    {
      address: `/u/${mika}`,
      title: "{{ player }}'s profile",
      values: { player: "Mika" },
      ...everybody("#336699", "AKATSUKI+"),
      parts: profileParts,
    },
    {
      address: `/u/${mika}?mode=3`,
      title: "{{ player }}'s profile",
      values: { player: "Mika" },
      ...everybody("Dan ranks", "4K #1,234 · 7K #78", "4K #56 · 7K #9"),
      parts: { ...profileParts, "/users/dans": "Azimuth" },
    },
    { address: "/u/Mika?mode=1", leadsTo: `/u/${mika}?mode=1` },
  ],
};

type WithAddress<T> = T & { address: string };

export const pages: WithAddress<Page>[] = [];
export const redirects: WithAddress<Redirect>[] = [];

for (const [route, found] of Object.entries(routes)) {
  for (const entry of [found].flat()) {
    const { address = route } = entry;
    if ("leadsTo" in entry) redirects.push({ ...entry, address });
    else pages.push({ ...entry, address });
  }
}
