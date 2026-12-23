import { Link } from "@tanstack/react-router";
import { type Clan, type ClanPlay, type ClanStatsChoice, playsPerClan } from "#/api/clans";
import { ChosenPart } from "#/components/ChosenPart";
import { LoadingRows } from "#/components/Loading";
import { ModBadges } from "#/components/ModBadges";
import { formatNumber } from "#/domain/format";
import type { Mode } from "#/domain/modes";
import { smallAvatarUrl, coverUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { useClanPlays } from "#/queries/clans";
import "./BestPlays.css";

/** The best play of each member, up to a few. Otherwise, the best member would often have all of them. */
export const BestPlays = ({ clan, choice }: { clan: Clan; choice: ClanStatsChoice }) => {
  const { t } = useI18n();
  return (
    <section className="info-card">
      <h2>{t("Members' best plays")}</h2>
      <ChosenPart
        choice={choice}
        placeholder={
          <LoadingRows rows={Math.min(clan.members.length, playsPerClan)} className="loading-clan-plays" />
        }
      >
        {(shown) => <Plays choice={shown} />}
      </ChosenPart>
    </section>
  );
};

const Plays = ({ choice }: { choice: ClanStatsChoice }) => {
  const { t } = useI18n();
  const plays = useClanPlays(choice);
  if (plays.length === 0) return <p className="clan-empty">{t("No scores yet")}</p>;
  return (
    <ol className="clan-plays">
      {plays.map((play) => (
        <Play key={play.id} play={play} mode={choice.mode} />
      ))}
    </ol>
  );
};

const Play = ({ play: { user, beatmap, pp, mods }, mode }: { play: ClanPlay; mode: Mode }) => (
  <li className="clan-play">
    <div
      className="clan-play-pictures"
      style={{
        backgroundImage: `url("${coverUrl(beatmap.beatmapset_id, "card")}"), var(--cover-placeholder)`,
      }}
    >
      <img src={smallAvatarUrl(user.id)} className="clan-play-avatar" loading="lazy" alt="" />
    </div>
    <div className="clan-play-details">
      <Link to="/b/$beatmapId" params={{ beatmapId: String(beatmap.beatmap_id) }} className="clan-play-map">
        {beatmap.song_name}
      </Link>
      <span className="clan-play-by">
        <Link to="/u/$user" params={{ user: String(user.id) }}>
          {user.username}
        </Link>
        <ModBadges mods={mods} mode={mode} />
      </span>
    </div>
    <span className="clan-play-pp">{formatNumber(Math.round(pp))}pp</span>
  </li>
);
