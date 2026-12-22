# website

The [akatsuki.gg](https://akatsuki.gg) website: React, rendered on the server by
[TanStack Start](https://tanstack.com/start). It has no database and no secrets. Everything it shows and changes
goes through [akatsuki-api](https://github.com/osuAkatsuki/akatsuki-api).

## Development

You need Node 24 and pnpm. Node builds the website and runs its tools. In production and in the tests, the built website
runs on Bun, which pnpm installs.

```sh
pnpm install
pnpm api   # in another terminal: an API with players who don't exist, where you're logged in as one of them
export API_URL=http://127.0.0.1:40001 PROFILE_HISTORY_URL=http://127.0.0.1:40001 GAME_SERVER_URL=http://127.0.0.1:40001
pnpm dev   # http://localhost:3000
```

`pnpm api` runs the stand-in for [akatsuki-api](https://github.com/osuAkatsuki/akatsuki-api) that the tests use, in
`tests/api`. It forgets all changes when it stops. To use a real one, run akatsuki-api yourself and change `API_URL`.

Run every check with one command:

```sh
pnpm check
```

It checks formatting, types, lint, if something isn't used anymore, which code may use which
(`.dependency-cruiser.cjs`), tests, the production build, and how much JavaScript browsers have to load. At last, it asks
the built website for all pages, in all languages, and also when the API fails.

This one opens them in a browser, on the screen of a computer and of a phone. It finds what moves while a page loads,
problems with accessibility, menus that are covered, requests that are made twice, and errors in the console:

```sh
pnpm exec playwright install --only-shell chromium   # once, and after an update of Playwright
pnpm check:browser
```

CI runs both for every pull request.

## Translations

Texts are in English in the code. `src/i18n` has their translations. After changing texts, or adding a language to
`src/domain/languages.ts`, run this. It has Claude translate what's new, removes what isn't used anymore, and needs
[Claude Code](https://claude.com/claude-code), logged in:

```sh
pnpm translations
```

It leaves the translations that are there alone, so correct them by hand. To have one translated again, delete it
first. Medals come from the API, which the script asks for their texts.

## Documents

What's at `/doc` is in `docs/`. The documents in `docs/en` are the originals: the name of a file is its address, and the
other folders have their translations. `scripts/documents.ts` turns the Markdown into HTML when the website is built.

A new document needs a place in the `order` of `scripts/documents.ts`. After changing an English document, or adding
one, run `pnpm translations` and commit the translations with it. `pnpm
check` fails if one is missing or out of date. To correct a translation, change it in its folder, and leave its
`reference_version` as it is: it says which version of the English document it belongs to. Corrections stay when the
English version changes.

## Deployment

`production-deploy` in `.github/workflows` runs all checks on every push to `main`. If they pass, it builds the `Dockerfile`
and starts it as the service `website`. `/_health` answers when the website runs.

## Settings

| Name                  | What it is                                                       |
| --------------------- | ---------------------------------------------------------------- |
| `API_URL`             | Where the server reaches akatsuki-api, without a path            |
| `PROFILE_HISTORY_URL` | Where the server reaches profile-history-service, without a path |
| `GAME_SERVER_URL`     | Where the server reaches bancho-service-rs, without a path       |
| `PORT`                | The port to listen on, 3000 if it's missing                      |

In production, nginx sends `/api/` to akatsuki-api and everything else here, so browsers find both at the same
address.

How the code is organised and written is in [AGENTS.md](AGENTS.md).

## Thanks

Akatsuki started in 2018 as a fork of [Ripple](https://ripple.moe). Thank you!
