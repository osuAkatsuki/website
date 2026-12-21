import type { LinkProps } from "@tanstack/react-router";
import { youtubeUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { useSession } from "#/queries/session";

/** Leads to one of our pages, or to another website. */
export type NavigationLink = { name: string } & (
  Pick<LinkProps, "to" | "params" | "search" | "activeOptions"> | { href: string }
);

interface Navigation {
  /** Pages that are a link of their own. */
  pages: readonly NavigationLink[];
  menus: readonly { title: string; links: readonly NavigationLink[] }[];
  /** What players find besides their profile, or how visitors become players. */
  account: readonly NavigationLink[];
}

/** Returns the links that are in the bar, and in the menu on phones. */
export const useNavigation = (): Navigation => {
  const { t } = useI18n();
  const user = useSession();
  return {
    pages: [{ name: t("Leaderboards"), to: "/leaderboard" }],
    menus: [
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
