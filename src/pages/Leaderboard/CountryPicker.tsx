import { useState } from "react";
import { ChoiceLink } from "#/components/ChoiceLink";
import { Dialog } from "#/components/Dialog";
import { Flag } from "#/components/Flag";
import { Loading, LoadingRows } from "#/components/Loading";
import { countryName, isKnownCountry } from "#/domain/countries";
import { useI18n } from "#/i18n/I18n";
import { useCountries } from "#/queries/leaderboard";
import { addressOf, type PlayerRanking } from "./ranking";

/** Says whose leaderboard it is, everybody's or a country's, and opens the list of countries to choose another. */
export const CountryPicker = ({ ranking }: { ranking: PlayerRanking }) => {
  const { t, language } = useI18n();
  const [open, setOpen] = useState(false);
  const { country } = ranking.choice;
  const close = () => {
    setOpen(false);
  };
  return (
    <>
      <button
        type="button"
        className="country-picker"
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true);
        }}
      >
        {country ? <Flag country={country} className="country-flag" decorative /> : <Globe />}
        {/* Browsers can name a country otherwise than the server, such as Palestine. */}
        <span suppressHydrationWarning>{country ? countryName(country, language) : t("All countries")}</span>
        <i className="fa-solid fa-chevron-down" aria-hidden="true" />
      </button>
      {open && (
        <Dialog label={t("All countries")} className="country-dialog" onClose={close}>
          <Loading placeholder={<LoadingRows rows={12} />}>
            <Countries ranking={ranking} onChoose={close} />
          </Loading>
        </Dialog>
      )}
    </>
  );
};

const Globe = () => <i className="fa-solid fa-earth-americas country-flag" aria-hidden="true" />;

const Countries = ({ ranking, onChoose }: { ranking: PlayerRanking; onChoose: () => void }) => {
  const { t, language } = useI18n();
  const countries = useCountries().filter(isKnownCountry);
  const choiceOf = (country: string | undefined) => ({
    ...addressOf({ ...ranking, choice: { ...ranking.choice, country, page: 1 } }),
    chosen: country === ranking.choice.country,
    className: "country-choice",
    onClick: onChoose,
  });
  return (
    <ul className="country-list">
      <li>
        <ChoiceLink {...choiceOf(undefined)}>
          <Globe />
          {t("All countries")}
        </ChoiceLink>
      </li>
      {countries.map((country) => (
        <li key={country}>
          <ChoiceLink {...choiceOf(country.toLowerCase())}>
            <Flag country={country} className="country-flag" decorative />
            {countryName(country, language)}
          </ChoiceLink>
        </li>
      ))}
    </ul>
  );
};
