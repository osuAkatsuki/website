import type { ReactNode } from "react";
import type { Account, Service } from "#/api/connections";
import { linkedProfileUrl, osuAvatarUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";

interface ServiceDescription {
  name: string;
  logo: ReactNode;
  /** The colour of its buttons. */
  colour: string;
  benefit: string;
  linkText: string;
  unlinkedText: string;
  /** What a linked account is called, and what's below that. */
  accountNames: (account: Account) => [string, string];
  profileUrl: (account: Account) => string;
  pictureUrl?: (account: Account) => string;
}

/** Returns what to show about a website that accounts can be linked with. */
export const useServiceDescription = (service: Service): ServiceDescription => {
  const { t } = useI18n();
  switch (service) {
    case "discord":
      return {
        name: t("Discord"),
        logo: <i className="fa-brands fa-discord" />,
        colour: "blue",
        benefit: t("Sync Discord roles and perks."),
        linkText: t("Link Discord"),
        unlinkedText: t("Your discord account has been unlinked."),
        accountNames: ({ id }) => [t("Discord account"), t("Discord ID {{ id }}", { id })],
        profileUrl: ({ id }) => linkedProfileUrl.discord(id),
      };
    case "twitch":
      return {
        name: t("Twitch"),
        logo: <i className="fa-brands fa-twitch" />,
        colour: "purple",
        benefit: t("Forward Twitch chat map links in-game."),
        linkText: t("Link Twitch"),
        unlinkedText: t("Your Twitch account has been unlinked."),
        accountNames: ({ username }) => [username, `@${username}`],
        profileUrl: ({ username }) => linkedProfileUrl.twitch(username),
      };
    case "osu":
      return {
        name: t("osu!"),
        logo: <img src="/static/images/logos/osu-logo.png" alt="" />,
        colour: "osu",
        benefit: t("Verify your official osu! identity."),
        linkText: t("Link osu!"),
        unlinkedText: t("Your official osu! account has been unlinked."),
        accountNames: ({ id, username }) => [username, t("osu! ID {{ id }}", { id })],
        profileUrl: ({ id }) => linkedProfileUrl.osu(id),
        pictureUrl: ({ id }) => osuAvatarUrl(id),
      };
  }
};
