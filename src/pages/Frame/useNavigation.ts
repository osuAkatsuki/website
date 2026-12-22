import type { LinkProps } from "@tanstack/react-router";
import { may } from "#/domain/privileges";
import { adminPanelUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { useSession } from "#/queries/session";

/** Leads to one of our pages, or to another website. */
export type NavigationLink = { name: string } & (
  Pick<LinkProps, "to" | "params" | "search" | "activeOptions"> | { href: string }
);

interface Navigation {
  /** What's for everybody. */
  pages: readonly NavigationLink[];
  /** What players find besides their profile, or how visitors become players. */
  account: readonly NavigationLink[];
}

/** Returns the links that are in the bar, and in the menu on phones. */
export const useNavigation = (): Navigation => {
  const { t } = useI18n();
  const user = useSession();
  return {
    pages: [
      { name: t("Leaderboards"), to: "/leaderboard" },
      { name: t("Patcher"), to: "/patcher" },
      { name: t("Docs"), to: "/doc" },
      { name: t("Discord"), href: "/discord" },
    ],
    account: user
      ? [
          { name: t("Friends"), to: "/friends" },
          { name: t("Settings"), to: "/settings" },
          ...(may(user, "openAdminPanel")
            ? [{ name: t("Admin Panel"), href: adminPanelUrl("overview") }]
            : []),
        ]
      : [
          { name: t("Log in"), to: "/login" },
          { name: t("Register"), to: "/register", activeOptions: { exact: true, includeSearch: false } },
        ],
  };
};
