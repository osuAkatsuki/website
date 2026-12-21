import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { friendsPerPage, type ListedPlayer } from "#/api/friends";
import { Content } from "#/components/Content";
import { Pagination } from "#/components/Pagination";
import type { useShownWhileLoading } from "#/components/useShownWhileLoading";
import { may } from "#/domain/privileges";
import { useI18n } from "#/i18n/I18n";
import { usePlayer } from "#/queries/session";
import { FriendCard } from "./FriendCard";
import "#/styles/hero.css";
import "#/styles/cards.css";
import "#/styles/tabs.css";
import "#/styles/player-cards.css";
import "./FriendsLayout.css";

interface FriendsLayoutProps {
  title: string;
  explanation: string;
  /** The address of this list. */
  to: "/friends" | "/followers";
  /** The page that was chosen. */
  page: number;
  players: readonly ListedPlayer[];
  /** Says if the players are still those of the last page. */
  shown: ReturnType<typeof useShownWhileLoading>[1];
}

/** A list of players, with the tabs for friends and followers on top. */
export const FriendsLayout = ({ title, explanation, to, page, players, shown }: FriendsLayoutProps) => {
  const hasNext = players.length === friendsPerPage;
  return (
    <Content>
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="page-title">{title}</h1>
          <p className="page-tagline">{explanation}</p>
        </div>
      </div>
      <div className="homepage-main">
        <section className="info-card friends-card">
          <Tabs />
          <div className="player-grid" {...shown}>
            {players.map((player) => (
              <FriendCard key={player.id} player={player} isFollower={to === "/followers"} />
            ))}
          </div>
          {(page > 1 || hasNext) && (
            <Pagination page={page} hasNext={hasNext} linkTo={(next) => ({ to, search: { p: next } })} />
          )}
        </section>
      </div>
    </Content>
  );
};

const Tabs = () => {
  const { t } = useI18n();
  const player = usePlayer();
  return (
    <div className="tabs friends-tabs">
      <Tab to="/friends">{t("Friends")}</Tab>
      {may(player, "seeFollowers") ? (
        <Tab to="/followers">{t("Followers")}</Tab>
      ) : (
        <span
          className="tab friends-locked"
          aria-disabled="true"
          data-position="bottom left"
          data-tooltip={t("Requires Akatsuki+")}
        >
          {t("Followers")}
        </span>
      )}
    </div>
  );
};

const Tab = ({ to, children }: { to: FriendsLayoutProps["to"]; children: ReactNode }) => (
  <Link
    className="tab"
    to={to}
    activeOptions={{ includeSearch: false }}
    activeProps={{ className: "active" }}
  >
    {children}
  </Link>
);
