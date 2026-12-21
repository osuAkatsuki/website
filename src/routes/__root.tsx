import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  retainSearchParams,
  Scripts,
} from "@tanstack/react-router";
import type { CSSProperties, ReactNode } from "react";
import { z } from "zod/mini";
import { earlySubmitsScript } from "#/components/earlySubmits";
import { ForbiddenPage } from "#/components/ForbiddenPage";
import { MessagesProvider } from "#/components/Messages";
import { NotFoundPage } from "#/components/NotFoundPage";
import { languageByCode, type LanguageCode } from "#/domain/languages";
import { fontAwesomeUrl, googleFontFilesUrl, googleFontsUrl } from "#/domain/urls";
import { type I18n, I18nProvider, useI18n } from "#/i18n/I18n";
import { Frame } from "#/pages/Frame/Frame";
import { load } from "#/queries/load";
import { sessionQuery } from "#/queries/session";
import { websiteQuery } from "#/queries/website";
import rubikCyrillic from "#/styles/fonts/rubik-cyrillic.woff2?url";
import rubikLatinExtended from "#/styles/fonts/rubik-latin-ext.woff2?url";
import rubik from "#/styles/fonts/rubik-latin.woff2?url";
import semantic from "#/styles/semantic.css?url";
import { obstacleOf } from "./-access";
import { contentSecurityPolicy } from "./-contentSecurity";
import { pageTitle } from "./-pageTitle";
import { languageParam } from "./-searchParams";
import "#/styles/palette.css";
import "#/styles/fonts.css";
import "#/styles/base.css";
import "#/styles/languages.css";
import "#/styles/semantic-changes.css";
import "#/styles/helpers.css";
import "#/styles/transitions.css";

interface RouterContext {
  queryClient: QueryClient;
  i18n: I18n;
  /** Only on the server. */
  nonce: string | undefined;
}

/** What most texts of a language need besides the usual letters. Preloaded, it's there when the page shows up. */
const extraLetters: Partial<Record<LanguageCode, string>> = {
  ru: rubikCyrillic,
  uk: rubikCyrillic,
  pl: rubikLatinExtended,
  tr: rubikLatinExtended,
  hu: rubikLatinExtended,
  ro: rubikLatinExtended,
};

/** Languages whose letters Rubik doesn't have use one of these, which are too big to keep here. */
const googleFont = (family: string) => [
  { rel: "preconnect", href: googleFontsUrl },
  { rel: "preconnect", href: googleFontFilesUrl, crossOrigin: "anonymous" as const },
  {
    rel: "stylesheet",
    href: `${googleFontsUrl}/css2?family=${family.replaceAll(" ", "+")}:wght@400;500;600&display=swap`,
  },
];

export const Route = createRootRouteWithContext<RouterContext>()({
  validateSearch: z.object({ lang: languageParam }),
  // A page in a language leads to the others in it, as do its redirects.
  search: { middlewares: [retainSearchParams(["lang"])] },
  beforeLoad: ({ search, context: { i18n } }) => {
    // The website gets its language when it loads, so links to another one are plain ones that load it again, as those
    // that `ownPage` leaves to the browser.
    if (search.lang !== undefined && search.lang !== i18n.language) {
      throw new Error(
        `The website is in ${i18n.language}, and only loading it again can show ${search.lang}.`,
      );
    }
  },
  loader: async ({ context: { queryClient } }) => {
    await Promise.all([load(queryClient, sessionQuery), load(queryClient, websiteQuery)]);
  },
  headers: ({ match: { context }, matches }) => ({
    // Every page says who is logged in, so it's only for its visitor. Browsers don't keep what only players can see, so
    // that nobody finds it there after they have logged out.
    "Cache-Control": matches.some((match) => "player" in match.context) ? "private, no-store" : "private",
    "Content-Security-Policy": contentSecurityPolicy(context.nonce ?? ""),
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
  }),
  head: ({ match: { context, _notFound: nothingToShow, error } }) => {
    const { t, language } = context.i18n;
    const { font } = languageByCode(language);
    const problem = obstacleOf(error) ? t("Forbidden") : t("Not Found");
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "description", content: t("The home of relaxed osu! gameplay") },
        // The website is dark already. Dark Reader would hide pictures in the backgrounds, and change the colours.
        { name: "darkreader-lock" },
        nothingToShow ? pageTitle(problem) : { title: "Akatsuki" },
      ],
      scripts: [{ children: earlySubmitsScript }],
      links: [
        { rel: "icon", href: "/favicon.ico" },
        ...(font ? googleFont(font) : []),
        ...[rubik, extraLetters[language]]
          .filter((href) => href !== undefined)
          .map((href) => ({
            rel: "preload",
            as: "font",
            type: "font/woff2",
            crossOrigin: "anonymous" as const,
            href,
          })),
        // Ours come after these two. The router adds whatever the page and its components import.
        { rel: "stylesheet", href: semantic },
        { rel: "stylesheet", href: fontAwesomeUrl },
      ],
    };
  },
  shellComponent: Document,
  component: Root,
  // Also for the other routes, unless they have their own.
  notFoundComponent: (error) => {
    const obstacle = obstacleOf(error);
    return obstacle ? <ForbiddenPage forGuests={obstacle === "forGuests"} /> : <NotFoundPage />;
  },
});

function Document({ children }: { children: ReactNode }) {
  const { i18n } = Route.useRouteContext();
  return (
    <I18nProvider value={i18n}>
      <HtmlDocument>{children}</HtmlDocument>
    </I18nProvider>
  );
}

const HtmlDocument = ({ children }: { children: ReactNode }) => {
  const { language } = useI18n();
  const { font } = languageByCode(language);
  return (
    // These fonts' letters are taller, so the styles give them more room.
    <html lang={language} {...(font && { className: "tall-letters", style: letters(font) })}>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
};

const letters = (font: string) => ({ "--letters": `"${font}"` }) as CSSProperties;

function Root() {
  return (
    <MessagesProvider>
      <Frame>
        <Outlet />
      </Frame>
    </MessagesProvider>
  );
}
