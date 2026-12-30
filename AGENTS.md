# How this code is organised and written

For people and for coding agents. `pnpm check` enforces most of it, and `pnpm check:browser` some more. The
[README](README.md) says how to run them, and how to get an API to develop against.

## Layers

Each layer may only use the ones below it.

| Folder           | What's in it                                                                              |
| ---------------- | ----------------------------------------------------------------------------------------- |
| `src/routes`     | One file per address. It checks the address, loads the data and sets the title. No markup |
| `src/pages`      | What a page looks like: one folder per page, which other pages don't use                  |
| `src/components` | What at least two others use. They get their data as props and never fetch any            |
| `src/queries`    | TanStack Query: one file per topic, with the queries and the hooks that use them          |
| `src/api`        | One function per endpoint, with a Zod schema of its answer                                |
| `src/i18n`       | Translations, and the documents of `/doc` in all languages                                |
| `src/domain`     | The rules of the game and the website, such as mods and grades. No React, no packages     |

`src/routes/leaderboard.tsx` and what it uses is the example to follow.

## Adding a page

1. Write a function in `src/api` for each endpoint that it needs, and the same endpoints with made-up data in
   `tests/api/api.ts`.
2. Write a query for each of them in `src/queries`, and a hook that the page reads it with.
3. Make a folder in `src/pages` with the component of the page.
4. Make the route in `src/routes`. The file's name is the address: `clans.create.tsx` is `/clans/create`, and
   `u.$user.tsx` is `/u/` with anything behind it. Helpers next to the routes start with a `-`, such as `-access.ts`, so
   that they don't become one.
5. If it needs styles of its own, put them next to the component, and import them there. See [Styles](#styles).
6. Run `pnpm translations` for its texts.
7. Add a line to `tests/pages.ts`. All tests of whole pages then include it.

`src/routeTree.gen.ts` is the list of all routes. `pnpm dev` and `pnpm build` write it, so run one of them after adding
or renaming a route, before `pnpm check`, and commit it with the route. Never change it by hand.

What several pages below the same address share is in a route of its own, such as `src/routes/settings.tsx`: it checks the
login, and shows the menu around whichever page is chosen. Pages below it only add their `settingsTitle`.

## Data

- A route's `loader` waits only for what the page can't start without: whatever decides its title, or if it exists.
  That's `load(queryClient, someQuery)`, and `Promise.all` if it's more than one.
- It starts everything else with `startLoading` or `startLoadingList`, without waiting. The page reads the same
  queries with `useSuspenseQuery` hooks, in components inside of a `<Loading>`, which shows a placeholder of the same
  size until then. On a first visit the server does the same, and sends those parts in the same response.
- `src/routes/u.$user.tsx` is the example to follow for pages with several parts.

## Changes on the screen

- Only another page has a transition and the line at the top. `isSamePage` says what counts as another page.
- What's chosen on a page, such as a mode, reacts right away: read it with `useLiveAddress`, not with `useSearch`.
  Parts that need new data use `useShownWhileLoading`. They stay, dimmed, and are replaced in one step. The new ones fade
  in, also if they were loaded before.
- Nothing that's shown may move because something else arrives. Pictures have a `width` and a `height`, or both in CSS.
  A placeholder is as high as what it stands for. If nobody can know that, the parts are in an element with the class
  `in-order`, with `LoadingRows` as their placeholders: each one shows up after those above it.
- If something can be missing, such as a rank, its row stays and says so.
- What can be linked to or reloaded is in the address: the mode, the page, a filter. The route's `validateSearch`
  checks it, with the helpers in `src/routes/-searchParams.ts`. Something wrong counts as missing.
- Pages that need a login have `beforeLoad: requireLogin`, and those that only some players may see
  `requirePermission("…")`, both from `src/routes/-access.ts`. Pages below one that has it don't repeat it. They read who
  is logged in with `usePlayer`, and all others with `useSession`. Pages that make no sense for players have
  `requireGuest`.
- What players may do with Akatsuki+ or as staff has a name in `src/domain/privileges.ts`: ask `may(player, "…")`, and
  never for a privilege.
- Changes are mutations in `src/queries`. They invalidate or set the queries that they change.
- What starts a change is an `ActionButton`, or a `SubmitButton` in a `Form`. They can't be pressed twice, say that
  they're busy, and keep the focus. `useMessages().show` says how it went, and `showAfter` does it on the next page.
- The API answers refusals with a `reason`, which `Refusal` has. Next to a function in `src/api` is a type with all of
  its reasons, such as `LogInRefusal`, and `useFailureMessage<LogInRefusal>({ … })` needs a text for each. Everything
  unexpected is an `ApiError`. It reaches `ErrorPage`, or is a message if it was a change or more of a list.
- What's missing is a `Refusal` with status 404. `loadOrNotFound` leads to the route's `notFoundComponent`, which is a
  `NotFoundPage`, and `orNull` makes it null. All pages that only say something are a `MessagePage`.
- Pages can do without bancho-service and profile-history-service, so requests to them soon give up. A part that needs
  more than its own data says in `failed` what it shows without them.
- Use `zod/mini`, never `zod`.
- IDs that can be bigger than 2^53 are strings in the API's answers, as `JSON.parse` would round them. Score IDs are, as
  autopilot's start at about 6.1 × 10^18. Read them with `z.string()`, which fails if the API sends a number. Never use
  `BigInt`: nothing calculates with an ID. The homepage's activity sends numbers, so it doesn't use them.
- There are no server functions. Loaders run on the server and in the browser, and talk to the API from both.

## React

- Derive values while rendering. `useEffect` is only for what's outside of React, such as the DOM or a timer.
- Navigate with `<Link>`, which shows the page without loading the website again. `useNavigate` is for when nothing is
  clicked. `ownPage` in `src/domain/urls.ts` decides what our pages are. In texts, `<RichText>` makes such links from
  `<a href='/doc/tos'>`, and `<TrustedHtml>` does the same for HTML from the API, documents and announcements.
- Texts and documents link to our pages by their path, such as `/doc/tos`, and never with `https://akatsuki.gg`.
  Our old domain, with `.pw` at the end, isn't ours anymore, so nothing may lead there. `scripts/addresses.test.ts` checks both.
- Addresses of other websites are in `src/domain/urls.ts`, unless they're part of a text.
- Use what browsers have before writing or adding something: `<dialog>` (`Dialog`), `<input type="range">`,
  `<input type="color">`, `Intl`.
- No new packages without a good reason. What browsers load has a budget, in `scripts/check-bundle-size.ts`.
- The server and the browser have to render the same. Times and anything random need care, as in `TimeAgo`.
- Export by name, and one component per file. Small ones that only it uses can be below it.

## Texts

- Write texts in English, in `t("…")`, or in `<RichText text="…" />` if they have tags or values that aren't text.
  Write them out there, so that the checks find them. Values have names: `t("{{ count }} online", { count })`.
- The translations are in `src/i18n/translations`. Use a text that's there already if one says the same. For new ones,
  run `pnpm translations`, and look at what it wrote.
- Never put texts together from parts, because other languages have another order.

## Accessibility

- Everything that can be clicked is a button or a link. Icons without a text need an `aria-label`.
- Every input has a label, every page has one `<h1>`, and headings don't skip a level.
- Say what's chosen with `aria-current` or `aria-pressed`, not only with a class.

## Styles

- Pages have the look of the homepage, and are built from its parts: `hero.css`, `buttons.css`,
  `cards.css`, `facts.css`, `stat-tiles.css`, `fields.css` (which `Form` has), `tabs.css`, `choice-group.css`, `player-cards.css` and
  `ModeBar`, `Pagination`, `Fact`, `StatTile`, `MessagePage` and `RankingTable`, and the `--home-*` colours.
  `src/pages/Leaderboard` is the example to follow.
- The gradient is for the mode, the main button of a page and what's switched on. What's chosen inside of a card is
  `--home-chosen` instead. A page's title band is slim, except with `hero-tall`, which is for pages that introduce
  something, such as the patcher. The homepage, the profile, clans and Akatsuki+ are a `wide-main`, and begin with a
  picture instead.
- A component's styles are next to it, in a file with its name, which it imports: `import "./Dialog.css"`. That's all it
  takes. The router loads them with the page, before it shows up.
- What several components share is in `src/styles`, such as `hero.css`, and each of them imports it. What every page has,
  such as the palette and what elements look like without a class, is imported in `src/routes/__root.tsx`.
- Styles stay when people go to another page, and the order of the files isn't certain, except that those of every page
  come first. So name or nest selectors such that they only fit what they're for, never just `td` or `.row`. A rule that
  changes what another file says has to be more specific, such as `.hero-section.beatmap-hero`.
- Players choose the icon of their badge with the words that Semantic UI 2 had for icons, such as "heart outline".
  `src/styles/player-icons.css` has them, and only for badges, which can have any icon. Our own icons have the classes
  of Font Awesome 6: `fa-solid fa-star`. After using a new one, run `pnpm icons`, as pages only have the icons that our
  code names.
- `[hr]` in a player's BBCode has the classes of Semantic UI too, `ui divider`. The API makes this HTML, so its classes are
  only in `Bbcode.css`.
- `scripts/unused.test.ts` fails if nothing uses a class, a variable or a file in `public/`. What others use is listed
  there, with the reason.

## Tests

- Rules go into `src/domain` and are tested there.
- Test what people would notice if it broke, not how it's written.
- `tests/pages.ts` has every page, with what has to be on it. `tsc` fails if a route is missing there.
- `tests/changes.test.tsx` has every mutation, with an example. It finds the queries that a mutation forgets to
  load again, if the stand-in for the API in `tests/api` changes the same things as the real one.
- `tests/browser.test.ts` is for what only a browser can show. Everything else is faster without one.
- A known bug that can't be fixed right away is marked as one in its test, with `test.fails` for example. Once it's fixed,
  the test says so.
