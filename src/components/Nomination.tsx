import { Link } from "@tanstack/react-router";
import { RichText } from "#/i18n/I18n";
import { TimeAgo } from "./TimeAgo";

interface NominationProps {
  className?: string;
  /** Null if nobody did, or if their profile is hidden */
  nominator: { id: number; username: string } | null;
  /** Null if it isn't known */
  at: string | null;
}

/** Who gave a beatmap the status that it doesn't have on osu!, and when. Shows nothing if neither is known. */
export const Nomination = ({ className, nominator, at }: NominationProps) => {
  const time = at !== null && <TimeAgo date={new Date(at)} />;
  const player = nominator && (
    <Link to="/u/$user" params={{ user: String(nominator.id) }}>
      {nominator.username}
    </Link>
  );
  if (!time && !player) return null;
  return (
    <span className={className}>
      {time && player && <RichText text="Nominated {{ time }} by {{ player }}" values={{ time, player }} />}
      {time && !player && <RichText text="Nominated {{ time }}" values={{ time }} />}
      {!time && player && <RichText text="Nominated by {{ player }}" values={{ player }} />}
    </span>
  );
};
