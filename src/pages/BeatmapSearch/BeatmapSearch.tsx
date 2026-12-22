import { hashKey } from "@tanstack/react-query";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { type BeatmapSearchChoice, beatmapsetsPerPage } from "#/api/beatmapSearch";
import { StatusIcon } from "#/components/BeatmapStatus";
import { ChoiceLink } from "#/components/ChoiceLink";
import { EmptyState } from "#/components/EmptyState";
import { Loading, LoadingRows } from "#/components/Loading";
import { Pagination } from "#/components/Pagination";
import { useShownWhileLoading } from "#/components/useShownWhileLoading";
import { modeNames, modes } from "#/domain/modes";
import { isSamePage } from "#/domain/pages";
import { useI18n } from "#/i18n/I18n";
import { useBeatmapSearch } from "#/queries/beatmapSearch";
import { addressOf, addressWith } from "./address";
import { BeatmapsetCard } from "./BeatmapsetCard";
import { SearchField } from "./SearchField";
import { StarSlider } from "./StarSlider";
import "#/styles/hero.css";
import "#/styles/cards.css";
import "#/styles/tabs.css";
import "#/styles/choice-group.css";
import "#/components/ModeBar.css";
import "./BeatmapSearch.css";

interface ChoiceProps {
  choice: BeatmapSearchChoice;
}

/** Finds ranked and loved beatmaps, above all those that osu! didn't rank or love. */
export const BeatmapSearch = ({ choice }: ChoiceProps) => {
  const { t } = useI18n();
  const navigate = useNavigate();
  const router = useRouter();
  const [shown, shownState] = useShownWhileLoading(choice);
  // Going back leads to the page before it, as with the links that choose something.
  const change = (changed: Partial<BeatmapSearchChoice>) => {
    // They also search a moment after something was typed. By then, somebody may be on the way to another page.
    if (!isSamePage(router.latestLocation.pathname, "/beatmaps")) return;
    void navigate({ ...addressWith(choice, changed), replace: true, resetScroll: false });
  };
  return (
    <>
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="page-title">{t("Beatmaps")}</h1>
          <p className="page-tagline">
            {t("Ranked and loved beatmaps, including many that only count on Akatsuki.")}
          </p>
          <SearchField
            searched={choice.text}
            onSearch={(text) => {
              change({ text });
            }}
          />
        </div>
      </div>
      <div className="homepage-main">
        <Modes choice={choice} />
        <section className="info-card beatmap-search in-order">
          <div className="beatmap-search-filters">
            <Origins choice={choice} />
            <Sorts choice={choice} />
          </div>
          <div className="beatmap-search-filters">
            <Statuses choice={choice} />
            <StarSlider
              chosen={choice.stars}
              onChoose={(stars) => {
                change({ stars });
              }}
            />
          </div>
          <Loading resetKey={hashKey([choice])} placeholder={<LoadingRows rows={12} />}>
            <div {...shownState}>
              <Results choice={shown} chosenPage={choice.page} />
            </div>
          </Loading>
        </section>
      </div>
    </>
  );
};

const Results = ({ choice, chosenPage }: ChoiceProps & { chosenPage: number }) => {
  const { t } = useI18n();
  const { found, beatmapsets } = useBeatmapSearch(choice);
  if (beatmapsets.length === 0 && choice.page > 1) {
    return (
      <>
        <EmptyState title={t("No beatmaps found.")} />
        <div className="pagination-bar">
          <Link {...addressOf({ ...choice, page: 1 })} className="pagination-arrow">
            <i className="fa-solid fa-arrow-left" aria-hidden="true" /> {t("Page {{ page }}", { page: 1 })}
          </Link>
        </div>
      </>
    );
  }
  if (beatmapsets.length === 0) {
    return (
      <EmptyState
        title={t("No beatmaps found.")}
        description={t("Try fewer words, or a wider range of stars.")}
      />
    );
  }
  return (
    <>
      <ul className="beatmapset-cards">
        {beatmapsets.map((beatmapset) => (
          <BeatmapsetCard key={beatmapset.id} beatmapset={beatmapset} stars={choice.stars} />
        ))}
      </ul>
      <Pagination
        page={chosenPage}
        hasNext={chosenPage * beatmapsetsPerPage < found}
        linkTo={(page) => addressOf({ ...choice, page })}
      />
    </>
  );
};

const Modes = ({ choice }: ChoiceProps) => {
  const { t } = useI18n();
  return (
    <div className="mode-bar beatmap-search-modes">
      <div className="choice-group" role="group" aria-label={t("Mode")}>
        {modes.map((mode) => (
          <ChoiceLink
            key={mode}
            {...addressWith(choice, { mode })}
            chosen={mode === choice.mode}
            className="choice"
          >
            {modeNames[mode]}
          </ChoiceLink>
        ))}
      </div>
    </div>
  );
};

const Origins = ({ choice }: ChoiceProps) => {
  const { t } = useI18n();
  return (
    <div className="tabs" role="group" aria-label={t("Beatmaps")}>
      <ChoiceLink
        {...addressWith(choice, { onlyAkatsuki: true })}
        chosen={choice.onlyAkatsuki}
        className="tab"
      >
        {t("Only on Akatsuki")}
      </ChoiceLink>
      <ChoiceLink
        {...addressWith(choice, { onlyAkatsuki: false })}
        chosen={!choice.onlyAkatsuki}
        className="tab"
      >
        {t("All ranked & loved")}
      </ChoiceLink>
    </div>
  );
};

const Sorts = ({ choice }: ChoiceProps) => {
  const { t } = useI18n();
  const names = { newest: t("Newest"), plays: t("Most played"), stars: t("Hardest") } as const;
  return (
    <div className="choice-group choice-group-inset" role="group" aria-label={t("Sorted by")}>
      {(["newest", "plays", "stars"] as const).map((sort) => (
        <ChoiceLink
          key={sort}
          {...addressWith(choice, { sort })}
          chosen={sort === choice.sort}
          className="choice"
        >
          {names[sort]}
        </ChoiceLink>
      ))}
    </div>
  );
};

const Statuses = ({ choice }: ChoiceProps) => {
  const { t } = useI18n();
  return (
    <div className="choice-group choice-group-inset" role="group" aria-label={t("Status")}>
      <ChoiceLink {...addressWith(choice, { status: undefined })} chosen={!choice.status} className="choice">
        {t("Any status")}
      </ChoiceLink>
      <ChoiceLink
        {...addressWith(choice, { status: "ranked" })}
        chosen={choice.status === "ranked"}
        className="choice"
      >
        <StatusIcon status={2} /> {t("Ranked")}
      </ChoiceLink>
      <ChoiceLink
        {...addressWith(choice, { status: "loved" })}
        chosen={choice.status === "loved"}
        className="choice"
      >
        <StatusIcon status={5} /> {t("Loved")}
      </ChoiceLink>
    </div>
  );
};
