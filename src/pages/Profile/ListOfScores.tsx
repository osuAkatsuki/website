import { lazy, Suspense, useState } from "react";
import type { PlayerScore, PlaysChoice, ScoreList } from "#/api/playerScores";
import { useScores } from "#/queries/playerScores";
import { LongList } from "./LongList";
import { ScoreTable } from "./ScoreTable";

const ScoreDetails = lazy(() =>
  import("./ScoreDetails").then((module) => ({ default: module.ScoreDetails })),
);

interface ListOfScoresProps {
  list: ScoreList;
  choice: PlaysChoice;
}

/** One of a player's lists of scores. A click on a score opens everything about it. */
export const ListOfScores = ({ list, choice }: ListOfScoresProps) => {
  const { scores, hasMore, isLoadingMore, loadMore } = useScores(list, choice);
  const [opened, setOpened] = useState<PlayerScore>();
  return (
    <>
      <LongList
        isEmpty={scores.length === 0}
        hasMore={hasMore}
        isLoadingMore={isLoadingMore}
        loadMore={loadMore}
      >
        <ScoreTable scores={scores} choice={choice} onOpen={setOpened} />
      </LongList>
      {opened && (
        <Suspense>
          <ScoreDetails
            score={opened}
            onClose={() => {
              setOpened(undefined);
            }}
          />
        </Suspense>
      )}
    </>
  );
};
