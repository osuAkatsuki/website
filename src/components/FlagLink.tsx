import { Link } from "@tanstack/react-router";
import { isKnownCountry } from "#/domain/countries";
import type { ModeChoice, RankedKeyCount } from "#/domain/modes";
import { Flag } from "./Flag";

interface FlagLinkProps {
  country: string;
  /** Which leaderboard it leads to. */
  choice: ModeChoice;
  keys?: RankedKeyCount;
  className?: string | undefined;
  /** See `Flag`. */
  flagClassName: string;
}

/** A player's flag that leads to the leaderboard of their country, or nothing if we don't know the country. */
export const FlagLink = ({ country, choice, keys, className, flagClassName }: FlagLinkProps) =>
  isKnownCountry(country) && (
    <Link
      to="/leaderboard"
      search={{ mode: choice.mode, rx: choice.variant, keys, country: country.toLowerCase() }}
      className={className}
    >
      <Flag country={country} className={flagClassName} />
    </Link>
  );
