import type { PlaysChoice } from "#/api/playerScores";
import { ChosenPart } from "#/components/ChosenPart";
import { LoadingRows } from "#/components/Loading";
import { useI18n } from "#/i18n/I18n";
import { useScores } from "#/queries/playerScores";
import { ListOfScores } from "./ListOfScores";

/** The scores that a player wants to show first. Without any, there's nothing. */
export const PinnedScores = ({ choice }: { choice: PlaysChoice }) => (
  <ChosenPart choice={choice} placeholder={<LoadingRows rows={2} className="loading-scores" />}>
    {(shown) => <Pinned choice={shown} />}
  </ChosenPart>
);

const Pinned = ({ choice }: { choice: PlaysChoice }) => {
  const { t } = useI18n();
  const { scores } = useScores("pinned", choice);
  if (scores.length === 0) return null;
  return (
    <section className="info-card profile-pinned">
      <h2>{t("Pinned")}</h2>
      <ListOfScores list="pinned" choice={choice} />
    </section>
  );
};
