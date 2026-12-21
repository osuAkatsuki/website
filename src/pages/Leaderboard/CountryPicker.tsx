import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ChoiceLink } from "#/components/ChoiceLink";
import { Dialog } from "#/components/Dialog";
import { Flag } from "#/components/Flag";
import { Loading } from "#/components/Loading";
import { countryName, isKnownCountry } from "#/domain/countries";
import { useI18n } from "#/i18n/I18n";
import { countriesQuery, useCountries } from "#/queries/leaderboard";
import { startLoading } from "#/queries/load";
import { addressOf, type PlayerRanking } from "./ranking";
import "#/styles/buttons.css";

/** Says whose leaderboard it is, everybody's or a country's, and opens the list of countries to choose another. */
export const CountryPicker = ({ ranking }: { ranking: PlayerRanking }) => {
  const { t, language } = useI18n();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const { country } = ranking.choice;
  // Before the click, so that the list is usually there when it opens.
  const prepare = () => {
    startLoading(queryClient, countriesQuery);
  };
  const close = () => {
    setOpen(false);
  };
  return (
    <>
      <button
        type="button"
        className="btn-secondary btn-small country-picker"
        aria-haspopup="dialog"
        onPointerEnter={prepare}
        onFocus={prepare}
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
        <Dialog label={t("All countries")} look="home" onClose={close}>
          <Loading placeholder={<CountriesLoading />}>
            <Countries ranking={ranking} onChoose={close} />
          </Loading>
        </Dialog>
      )}
    </>
  );
};

/** About as many as there are, so that the dialog keeps its size. */
const countriesWhileLoading = 120;

/** Grey flags and names where the countries will be. */
const CountriesLoading = () => {
  const { t } = useI18n();
  return (
    <div>
      <span className="sr-only">{t("Loading...")}</span>
      <ul className="country-list" aria-hidden="true">
        {Array.from({ length: countriesWhileLoading }, (_, index) => (
          <li key={index} className="country-choice">
            <span className="country-flag country-loading" />
            <span className="country-loading country-name-loading" />
          </li>
        ))}
      </ul>
    </div>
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
