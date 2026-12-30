// After a change, other pages may not show what was there before. This opens all pages, changes something, and compares
// what the website remembers with what the API says now. So it finds whatever a mutation forgets to load again.
import { isDeepStrictEqual } from "node:util";
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import { createMemoryHistory } from "@tanstack/react-router";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";
import { createI18n, I18nProvider } from "#/i18n/I18n";
import {
  useChangeClan,
  useCreateClan,
  useGenerateInvite,
  useJoinClan,
  useKickMember,
  useLeaveClan,
  useSaveClanBackground,
  useSaveClanIcon,
  useTransferClan,
} from "#/queries/clans";
import { useUnlink } from "#/queries/connections";
import { useChangeFriendship } from "#/queries/friends";
import { useSaveAvatar, useSaveBackground, useSaveUserpage } from "#/queries/personalisation";
import { useFinishRecovery } from "#/queries/passwordRecovery";
import { usePinScore } from "#/queries/playerScores";
import { useRegister } from "#/queries/registration";
import { useLogIn, useLogOut } from "#/queries/session";
import { useRename, useSaveCredentials, useSaveSettings } from "#/queries/settings";
import { getRouter } from "#/router";
import { createApi, scoreId } from "./api/api.ts";
import { follower, mika, nobody, ren } from "./api/data.ts";
import { pages } from "./pages.ts";

vi.mock("#/api/environment", () => ({ apiTransport: () => ({ origin: "http://api.test", headers: {} }) }));
vi.mock("#/i18n/currentLanguage", () => ({ currentLanguage: () => "en" }));

afterEach(() => {
  vi.unstubAllGlobals();
});

interface Change {
  who: number | undefined;
  make: (queryClient: QueryClient) => Promise<unknown>;
}

/** Calls a hook outside of a page. */
const callHook = <T,>(useHook: () => T, queryClient: QueryClient): T => {
  const results: T[] = [];
  const Caller = () => {
    results.push(useHook());
    return null;
  };
  renderToStaticMarkup(
    <QueryClientProvider client={queryClient}>
      <I18nProvider value={createI18n("en", {})}>
        <Caller />
      </I18nProvider>
    </QueryClientProvider>,
  );
  const [result] = results;
  if (result === undefined) throw new Error("The hook didn't return anything.");
  return result;
};

/** Somebody changes something, which is Mika if it isn't said. Null stands for a visitor who isn't logged in. */
const change = <T,>(
  useChange: () => { mutateAsync: (variables: T) => Promise<unknown> },
  variables: T,
  { who = mika }: { who?: number | null } = {},
): Change => ({
  who: who ?? undefined,
  make: (queryClient) => callHook(useChange, queryClient).mutateAsync(variables),
});

const osu = { playerId: mika, mode: 0, variant: 0 } as const;
const account = { username: "Nobody 1", email: "nobody@example.com", password: "12345678", captcha: "" };
const clan = { name: "Insomniacs", tag: "ZZZ", description: "No sleep.", status: 1 };
const picture = new File(["not really a picture"], "icon.png", { type: "image/png" });

/** Each mutation of src/queries, by its name, with examples of what it's used for. */
const changes: Record<string, Change[]> = {
  useSaveSettings: [
    change(useSaveSettings, {
      favourite_mode: 1,
      user_title: "",
      vanilla_pp_leaderboards: true,
      custom_badge: { name: "Sleepy", icon: "fa-bed", show: true },
      accent_colour: "#00aaff",
    }),
  ],
  useSaveCredentials: [
    change(useSaveCredentials, { current_password: "1", new_password: "", email: "new@example.com" }),
  ],
  useRename: [change(useRename, "Mika again")],
  useUnlink: [change(useUnlink, "discord")],
  useSaveAvatar: [change(useSaveAvatar, new File([], "new.png", { type: "image/png" }))],
  useSaveBackground: [
    change(useSaveBackground, "#ffffff"),
    change(useSaveBackground, new File([], "new.png", { type: "image/png" })),
  ],
  useSaveUserpage: [change(useSaveUserpage, "I sleep now")],
  usePinScore: [
    change(() => usePinScore(osu), { id: scoreId(mika, 1), pinned: true }),
    change(() => usePinScore(osu), { id: scoreId(mika, 20), pinned: false }),
  ],
  useChangeFriendship: [
    change(() => useChangeFriendship(follower), "none"),
    change(() => useChangeFriendship(ren), "mutual"),
  ],
  useCreateClan: [change(useCreateClan, clan, { who: nobody })],
  useJoinClan: [change(useJoinClan, { id: 2 }, { who: nobody })],
  useLeaveClan: [
    change(useLeaveClan, { id: 1, disband: false }, { who: ren }),
    // Who owns the clan disbands it.
    change(useLeaveClan, { id: 1, disband: true }),
  ],
  useChangeClan: [change(useChangeClan, clan)],
  useSaveClanBackground: [change(useSaveClanBackground, picture), change(useSaveClanBackground, null)],
  useSaveClanIcon: [change(useSaveClanIcon, picture), change(useSaveClanIcon, null)],
  useKickMember: [change(useKickMember, ren)],
  useTransferClan: [change(useTransferClan, ren)],
  useGenerateInvite: [change(useGenerateInvite, undefined)],
  useLogIn: [change(useLogIn, { username: "Mika", password: "1" }, { who: null })],
  useLogOut: [change(useLogOut, undefined)],
  // It logs out everywhere.
  useFinishRecovery: [change(useFinishRecovery, { key: "right", password: "12345678" })],
  useRegister: [change(useRegister, account, { who: null })],
};

/** Mutations that only ask for something, or change what no page shows. */
const withoutEffect = [
  "useExportData",
  "useFindPlayerId",
  "useLoadOlderEvents",
  "useMakeIrcToken",
  "useRequestRecovery",
];

const modules = import.meta.glob<Record<string, unknown>>("../src/queries/*.ts", { eager: true });

test("every mutation is here", () => {
  const mutations = Object.values(modules)
    .flatMap((module) => Object.entries(module))
    .filter(([, value]) => typeof value === "function" && /use\w*Mutation\b/.test(value.toString()))
    .map(([name]) => name);
  expect([...Object.keys(changes), ...withoutEffect].sort()).toEqual(mutations.sort());
});

/** Every page, and a few more profiles and clans for those that are changed. */
const addresses = [...pages.map(({ address }) => address), `/u/${nobody}`, `/u/${follower}`, "/c/2"];

type Router = Awaited<ReturnType<typeof getRouter>>;

const waitForAnswers = ({ options }: Router) =>
  vi.waitFor(() => {
    expect(options.context.queryClient.isFetching()).toBe(0);
  });

/** Opens all pages, one after the other, and returns what their routes loaded, which they use for the title. */
const openAll = async (router: Router) => {
  const loaded: Record<string, unknown> = {};
  for (const address of addresses) {
    router.update({ ...router.options, history: createMemoryHistory({ initialEntries: [address] }) });
    await router.load();
    loaded[address] = router.state.matches.map(({ loaderData, status }) => ({ loaderData, status }));
  }
  await waitForAnswers(router);
  return loaded;
};

/** Returns what the queries know that don't have to ask again. */
const answersIn = ({ options }: Router) => {
  const queries = options.context.queryClient.getQueryCache().getAll();
  return Object.fromEntries(
    queries.filter((query) => !query.isStale()).map(({ queryHash, state }) => [queryHash, state.data]),
  );
};

/** Returns what's different in two records, of what both have. */
const differences = (some: Record<string, unknown>, others: Record<string, unknown>) =>
  Object.keys(some).filter((key) => key in others && !isDeepStrictEqual(some[key], others[key]));

const cases = Object.entries(changes).flatMap(([name, examples]) =>
  examples.map((example, index) => ({ name: index === 0 ? name : `${name} ${index + 1}`, ...example })),
);

test.each(cases)("$name", async ({ who, make }) => {
  const api = createApi(who);
  vi.stubGlobal("fetch", async (address: string, options?: RequestInit) => {
    const answer = await api(new Request(address, options));
    if (!answer) throw new Error(`${address} is missing in tests/api/api.ts.`);
    return answer;
  });
  const router = await getRouter();
  await openAll(router);
  const before = answersIn(router);

  await make(router.options.context.queryClient);
  await waitForAnswers(router);
  const after = answersIn(router);
  const loaded = await openAll(router);

  // Somebody who has just come to the website
  const newRouter = await getRouter();
  const newlyLoaded = await openAll(newRouter);
  const now = answersIn(newRouter);

  expect(differences(before, now), "nothing was changed in tests/api/api.ts").not.toEqual([]);
  expect([...differences(after, now), ...differences(loaded, newlyLoaded)]).toEqual([]);
});
