/** Score, accuracy, combo and Score V2. The numbers are those of the game. */
export type Scoring = 0 | 1 | 2 | 3;

/** Head-to-Head, Tag Co-op, Team VS and Tag Team VS. */
export type TeamMode = 0 | 1 | 2 | 3;

/** No team, blue and red. */
export type Team = 0 | 1 | 2;

export const hasTeams = (teamMode: TeamMode): boolean => teamMode === 2 || teamMode === 3;

interface TeamPlay {
  team: Team;
  passed: boolean;
  score: number;
  accuracy: number;
  max_combo: number;
}

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
const average = (values: readonly number[]) => sum(values) / Math.max(values.length, 1);

const teamResult = (scoring: Scoring, plays: readonly TeamPlay[]): number => {
  switch (scoring) {
    case 1:
      return average(plays.map((play) => play.accuracy));
    case 2:
      return average(plays.map((play) => play.max_combo));
    case 0:
    case 3:
      return sum(plays.map((play) => play.score));
  }
};

/** Returns what the teams reached: all scores together, or the average accuracy or combo. Who failed doesn't count. */
export const teamResults = (scoring: Scoring, plays: readonly TeamPlay[]) => {
  const passed = plays.filter((play) => play.passed);
  const playsOf = (team: Team) => passed.filter((play) => play.team === team);
  return { blue: teamResult(scoring, playsOf(1)), red: teamResult(scoring, playsOf(2)) };
};

interface Event {
  id: number;
  /** Everything else that happens, such as a player joining, has none. */
  game: object | null;
}

/** Adds events to those that are known already. Those that are in both are replaced. */
export const mergeEvents = <T extends Event>(known: readonly T[], loaded: readonly T[]): T[] =>
  [...new Map([...known, ...loaded].map((event) => [event.id, event])).values()].sort((a, b) => a.id - b.id);

/** More events than people cause between a game and the last of its scores. */
const eventsAfterGame = 20;

/**
 * Returns the event after which to ask for news. The last game is asked for again, as its scores come in when it
 * has ended. But not if much has happened since, because the API only returns so many events at once.
 */
export const newsStart = (known: readonly Event[]): number => {
  const game = known.slice(-eventsAfterGame).findLast((event) => event.game);
  return game ? game.id - 1 : (known.at(-1)?.id ?? 0);
};

interface Answer {
  /** Null while the match is played. */
  end_time: string | null;
  /** Events of players who are gone count here, but are left out of the events themselves. */
  latest_event_id: number;
}

/**
 * Returns whether nothing about a match can change anymore. `known` is the last event from before the answer, and
 * `latest` the last one with it.
 */
export const isOver = (
  { end_time, latest_event_id }: Answer,
  known: Event | undefined,
  latest: Event | undefined,
): boolean => end_time !== null && (latest?.id === latest_event_id || latest?.id === known?.id);

/** Splits events into games, which are alone, and what happened between them. */
export const splitAtGames = <T extends Event>(events: readonly T[]): T[][] => {
  const parts: T[][] = [];
  for (const event of events) {
    const last = parts.at(-1);
    if (last && !event.game && !last[0]?.game) last.push(event);
    else parts.push([event]);
  }
  return parts;
};
