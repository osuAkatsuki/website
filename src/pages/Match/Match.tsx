import type { MatchEvent } from "#/api/matches";
import { ActionButton } from "#/components/ActionButton";
import { Content } from "#/components/Content";
import { useFailureMessage } from "#/components/Messages";
import { splitAtGames } from "#/domain/matches";
import { useI18n } from "#/i18n/I18n";
import { useLoadOlderEvents, useMatch } from "#/queries/matches";
import { EventRow } from "./EventRow";
import { Game } from "./Game";
import "#/styles/buttons.css";
import "#/styles/hero.css";
import "#/styles/cards.css";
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
    <Content>
      <div className="hero-section match-hero">
        <div className="hero-content">
          <h1 className="page-title">{match.name}</h1>
        </div>
      </div>
      <div className="homepage-main match-main">
        {firstId !== undefined && firstId !== match.first_event_id && (
          <div className="match-older">
            <ActionButton
              className="btn-secondary btn-small"
              busy={loadingOlder}
              onClick={() => {
                loadOlder(firstId, { onError: showFailure });
              }}
            >
              <i className="fa-solid fa-arrow-up" aria-hidden="true" /> {t("Show more")}
            </ActionButton>
          </div>
        )}
        {splitAtGames(match.events).map((events) => (
          <Part key={events[0]?.id} events={events} currentGameId={ended ? null : match.current_game_id} />
        ))}
        {!ended && (
          <div className="info-card match-progress">
            <i className="fa-solid fa-circle-notch fa-spin" aria-hidden="true" />
            {t("Match in progress")}
          </div>
        )}
      </div>
    </Content>
  );
};

/** A game, or what happened between two of them. */
const Part = ({ events, currentGameId }: { events: readonly MatchEvent[]; currentGameId: number | null }) => {
  const game = events[0]?.game;
  if (game) return <Game game={game} running={game.id === currentGameId} />;
  return (
    <div className="match-events">
      {events.map((event) => (
        <EventRow key={event.id} event={event} />
      ))}
    </div>
  );
};
