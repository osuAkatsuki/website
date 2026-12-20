import { hashKey } from "@tanstack/react-query";
import { CatchBoundary } from "@tanstack/react-router";
import { lazy, Suspense, useState } from "react";
import type { PlayerScore, PlaysChoice, ScoreList as ScoreListName } from "#/api/playerScores";
import { ChosenPart } from "#/components/ChosenPart";
import { Loading, LoadingRows } from "#/components/Loading";
import { useI18n } from "#/i18n/I18n";
import { useMostPlayed, useScores } from "#/queries/playerScores";
import { LongList } from "./LongList";
import { PlayedBeatmapRow } from "./PlayedBeatmapRow";
import { ScoreRow } from "./ScoreRow";
import { Section } from "./Section";
import "./Scores.css";

const ScoreDetails = lazy(() =>
  import("./ScoreDetails").then((module) => ({ default: module.ScoreDetails })),
);

/** A player's scores and the beatmaps that they played the most. */
export const Scores = ({ choice }: { choice: PlaysChoice }) => {
  const [first] = useState(choice);
  return (
    <ChosenPart choice={choice} placeholder={<LoadingRows rows={5} className="loading-scores" />}>
      {(shown) => (
        <>
          {/* At first, each list is shown as soon as possible. Those of another mode replace them all at once. */}
          {hashKey([shown]) !== hashKey([first]) && <WaitForAll choice={shown} />}
          <Lists key={hashKey([shown])} choice={shown} />
        </>
      )}
    </ChosenPart>
  );
};

/** Shows nothing, but what's around it waits until all lists are there. */
const WaitForAll = ({ choice }: { choice: PlaysChoice }) => (
  // If one of them fails, it says so itself.
  <CatchBoundary getResetKey={() => hashKey([choice])} errorComponent={() => null}>
    <AllScores choice={choice} />
  </CatchBoundary>
);

const AllScores = ({ choice }: { choice: PlaysChoice }) => {
  useScores("pinned", choice);
  useScores("best", choice);
  useScores("first", choice);
  useScores("recent", choice);
  useMostPlayed(choice);
  return null;
};

const Lists = ({ choice }: { choice: PlaysChoice }) => {
  const { t } = useI18n();
  const [opened, setOpened] = useState<PlayerScore>();
  return (
    <>
      <div className="ui segments in-order">
        <Section title={t("Pinned scores")} className="margin">
          <Loading placeholder={<LoadingRows rows={5} className="loading-scores" />}>
            <ScoreList list="pinned" choice={choice} onOpen={setOpened} />
          </Loading>
        </Section>
        <Section title={t("Best scores")} className="margin">
          <Loading placeholder={<LoadingRows rows={5} className="loading-scores" />}>
            <ScoreList list="best" choice={choice} onOpen={setOpened} />
          </Loading>
        </Section>
        <Section title={t("Most played beatmaps")} className="margin">
          <Loading placeholder={<LoadingRows rows={5} className="loading-scores" />}>
            <MostPlayed choice={choice} />
          </Loading>
        </Section>
        <Section
          title={
            <>
              {t("First Place Ranks")}{" "}
              <Loading placeholder={null} failed={null}>
                <FirstPlacesCount choice={choice} />
              </Loading>
            </>
          }
          className="margin"
        >
          <Loading placeholder={<LoadingRows rows={5} className="loading-scores" />}>
            <ScoreList list="first" choice={choice} onOpen={setOpened} />
          </Loading>
        </Section>
        <Section title={t("Recent scores")} className="margin">
          <Loading placeholder={<LoadingRows rows={5} className="loading-scores" />}>
            <ScoreList list="recent" choice={choice} onOpen={setOpened} />
          </Loading>
        </Section>
      </div>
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

interface ScoreListProps {
  list: ScoreListName;
  choice: PlaysChoice;
  onOpen: (score: PlayerScore) => void;
}

const ScoreList = ({ list, choice, onOpen }: ScoreListProps) => {
  const { scores, ...more } = useScores(list, choice);
  return (
    <LongList {...more}>
      {scores.map((score) => (
        <ScoreRow key={score.id} score={score} choice={choice} onOpen={onOpen} />
      ))}
    </LongList>
  );
};

const MostPlayed = ({ choice }: { choice: PlaysChoice }) => {
  const { played, ...more } = useMostPlayed(choice);
  return (
    <LongList {...more}>
      {played.map((one) => (
        <PlayedBeatmapRow key={one.beatmap.beatmap_id} played={one} />
      ))}
    </LongList>
  );
};

const FirstPlacesCount = ({ choice }: { choice: PlaysChoice }) => {
  const { t } = useI18n();
  const { total = 0 } = useScores("first", choice);
  return <span className="first-places-count">({t("{{ total }} in total", { total })})</span>;
};
