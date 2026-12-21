import { type LinkProps, useRouterState } from "@tanstack/react-router";
import { boardOf } from "#/domain/rankings";
import { youtubeUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { useSession } from "#/queries/session";

/** Leads to one of our pages, or to another website. */
export type NavigationLink = { name: string } & (
  Pick<LinkProps, "to" | "params" | "search" | "activeOptions"> | { href: string }
);

interface Navigation {
  menus: readonly { title: string; links: readonly NavigationLink[] }[];
  /** What players find besides their profile, or how visitors become players. */
  account: readonly NavigationLink[];
}

/** Returns the links that are in the bar, and in the menu on phones. */
export const useNavigation = (): Navigation => {
  const { t } = useI18n();
  const user = useSession();
  const board = useRouterState({ select: ({ location }) => boardOf(location.search) });
  return {
    menus: [
      {
        title: t("Leaderboard"),
        links: [
          // Each address is a part of other leaderboards' addresses, which would mark it as current with them.
          { name: t("Performance"), to: "/leaderboard", activeOptions: { exact: board !== "pp" } },
          {
            name: t("Score"),
            to: "/leaderboard",
            search: { sort: "score" },
            activeOptions: { exact: board === "clans" },
          },
          { name: t("Clans"), to: "/leaderboard", search: { of: "clans" } },
        ],
      },
      {
        title: t("Information"),
        links: [
          { name: t("Documentation"), to: "/doc", activeOptions: { exact: true } },
          { name: t("Rules"), to: "/doc/$slug", params: { slug: "tos" } },
          { name: t("YouTube Channel"), href: youtubeUrl },
          { name: t("Akatsuki Patcher"), to: "/patcher" },
        ],
      },
    ],
    account: user
      ? [
          { name: t("Friends"), to: "/friends" },
          { name: t("Settings"), to: "/settings" },
        ]
      : [
          { name: t("Log in"), to: "/login" },
          { name: t("Register"), to: "/register", activeOptions: { exact: true, includeSearch: false } },
        ],
  };
};
