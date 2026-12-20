import type { MatchEvent } from "#/api/matches";
import { ActionButton } from "#/components/ActionButton";
import { Content } from "#/components/Content";
import { useFailureMessage } from "#/components/Messages";
import { splitAtGames } from "#/domain/matches";
import { useI18n } from "#/i18n/I18n";
import { useLoadOlderEvents, useMatch } from "#/queries/matches";
import { EventRow } from "./EventRow";
import { Game } from "./Game";
import "./Match.css";

/** What happened in a multiplayer match. It goes on while the match does. */
export const Match = ({ id }: { id: number }) => {
  const { t } = useI18n();
  const match = useMatch(id);
  const { mutate: loadOlder, isPending: loadingOlder } = useLoadOlderEvents(id);
  const showFailure = useFailureMessage({});
  const firstId = match.events[0]?.id;
  const ended = match.end_time !== null;

  return (
    <Content heading={{ title: t("Matches"), picture: "matches" }}>
      <div className="ui container">
        <div className="ui segment">
          <h2 className="ui small horizontal divider header">
            <span className="match-name-div">{match.name}</span>
          </h2>
          <div className="ui stackable one grid center aligned">
            {firstId !== undefined && firstId !== match.first_event_id && (
              <div className="ui segment load-old-button-segment">
                <ActionButton
                  className="ui labeled icon button"
                  busy={loadingOlder}
                  onClick={() => {
                    loadOlder(firstId, { onError: showFailure });
                  }}
                >
                  <i className="up arrow icon" />
                  {t("Show more")}
                </ActionButton>
              </div>
            )}
            {splitAtGames(match.events).map((events) => (
              <Part
                key={events[0]?.id}
                events={events}
                currentGameId={ended ? null : match.current_game_id}
              />
            ))}
            {!ended && (
              <div className="ui segment game-segment">
                <div className="ui active centered inline loader" />
                <div className="loading-circle-text">{t("Match in progress")}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Content>
  );
};

/** A game, or what happened between two of them. */
const Part = ({ events, currentGameId }: { events: readonly MatchEvent[]; currentGameId: number | null }) => {
  const game = events[0]?.game;
  if (game) return <Game game={game} running={game.id === currentGameId} />;
  return (
    <div className="ui segment events-segment">
      <div className="events-container">
        {events.map((event) => (
          <EventRow key={event.id} event={event} />
        ))}
      </div>
    </div>
  );
};
