import { countryName, flagUrl, isKnownCountry } from "#/domain/countries";
import { useI18n } from "#/i18n/I18n";
import "./Flag.css";

interface FlagProps {
  country: string;
  /** What gives it its size, and its place next to a name. */
  className?: string;
  /** Set it if the country's name is next to the flag, so that it isn't read out twice. */
  decorative?: boolean;
}

/** Shows a country's flag, or nothing if we don't know the country. */
export const Flag = ({ country, className = "new-flag", decorative = false }: FlagProps) => {
  const { language } = useI18n();
  if (!isKnownCountry(country)) return null;
  return (
    <img
      src={flagUrl(country)}
      className={className}
      alt={decorative ? "" : countryName(country, language)}
      loading="lazy"
    />
  );
};
