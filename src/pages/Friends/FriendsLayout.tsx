import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { friendsPerPage, type ListedPlayer } from "#/api/friends";
import { Content } from "#/components/Content";
import type { useShownWhileLoading } from "#/components/useShownWhileLoading";
import { may } from "#/domain/privileges";
import { useI18n } from "#/i18n/I18n";
import { usePlayer } from "#/queries/session";
import { FriendCard } from "./FriendCard";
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
  const { t } = useI18n();
  const hasPrevious = page > 1;
  const hasNext = players.length === friendsPerPage;

  return (
    <Content heading={{ title, picture: "friends" }}>
      <div className="ui container">
        <div className="ui segments">
          <div className="ui segment">
            <Tabs />
            <br />
            <br />
            {explanation}
          </div>
          <div className="ui segment">
            <div className="ui three column stackable grid" {...shown}>
              {players.map((player) => (
                <FriendCard key={player.id} player={player} isFollower={to === "/followers"} />
              ))}
            </div>
          </div>
          {(hasPrevious || hasNext) && (
            <div className="ui right aligned segment">
              <div className="ui pagination menu">
                {hasPrevious && (
                  <Link
                    className="icon item"
                    to={to}
                    search={{ p: page - 1 }}
                    aria-label={t("Previous page")}
                  >
                    <i className="left chevron icon" />
                  </Link>
                )}
                {hasNext && (
                  <Link className="icon item" to={to} search={{ p: page + 1 }} aria-label={t("Next page")}>
                    <i className="right chevron icon" />
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </Content>
  );
};

const Tabs = () => {
  const { t } = useI18n();
  const player = usePlayer();
  return (
    <div className="ui small buttons">
      <Tab to="/friends">{t("Friends")}</Tab>
      {may(player, "seeFollowers") ? (
        <Tab to="/followers">{t("Followers")}</Tab>
      ) : (
        <span data-position="bottom left" data-tooltip={t("Requires Akatsuki+")}>
          <span className="ui button btn-disabled" aria-disabled="true">
            {t("Followers")}
          </span>
        </span>
      )}
    </div>
  );
};

const Tab = ({ to, children }: { to: FriendsLayoutProps["to"]; children: ReactNode }) => (
  <Link className="ui button" to={to} activeOptions={{ includeSearch: false }}>
    {children}
  </Link>
);
