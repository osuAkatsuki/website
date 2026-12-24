import { hashKey } from "@tanstack/react-query";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { type BeatmapSearchChoice, beatmapsetsPerPage } from "#/api/beatmapSearch";
import { StatusIcon } from "#/components/BeatmapStatus";
import { ChoiceLink } from "#/components/ChoiceLink";
import { EmptyState } from "#/components/EmptyState";
import { Loading, LoadingRows } from "#/components/Loading";
import { ModeBar } from "#/components/ModeBar";
import { Pagination } from "#/components/Pagination";
import { useShownWhileLoading } from "#/components/useShownWhileLoading";
import { isSamePage } from "#/domain/pages";
import {
  longestLength,
  type ModsForPp,
  modsForPp,
  mostBpm,
  mostPp,
  searchedKeyCounts,
} from "#/domain/searches";
import { useI18n } from "#/i18n/I18n";
import { useBeatmapSearch } from "#/queries/beatmapSearch";
import { useSession } from "#/queries/session";
import { addressOf, addressWith, sortsOf } from "./address";
import { BeatmapsetCard } from "./BeatmapsetCard";
import { BpmSlider, LengthSlider, PpSlider } from "./PpSlider";
import { SearchField } from "./SearchField";
import { StarSlider } from "./StarSlider";
import { StyleChoice, StylePlaceholder } from "./StyleChoice";
import { Toggle } from "./Toggle";
import "#/styles/hero.css";
import "#/styles/cards.css";
import "#/styles/tabs.css";
import "#/styles/choice-group.css";
import "./BeatmapSearch.css";

interface ChoiceProps {
  choice: BeatmapSearchChoice;
}

/** Finds ranked and loved beatmaps, above all those that give the pp that somebody is looking for. */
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
        <div className="beatmap-search-modes">
          <ModeBar
            chosen={choice}
            // Each mode has its own tags, and only mania has keys.
            linkTo={(wanted) =>
              addressWith(choice, {
                ...wanted,
                ...(wanted.mode !== choice.mode && { tags: [], keys: undefined }),
              })
            }
          />
        </div>
        <section className="info-card beatmap-search in-order">
          <div className="beatmap-search-filters">
            <Statuses choice={choice} />
            <Sorts choice={choice} />
          </div>
          <Filters choice={choice} change={change} />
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
    return <EmptyState title={t("No beatmaps found.")} description={t("Try fewer words or filters.")} />;
  }
  return (
    <>
      <ul className="beatmapset-cards">
        {beatmapsets.map((beatmapset) => (
          <BeatmapsetCard
            key={beatmapset.id}
            beatmapset={beatmapset}
            stars={choice.stars}
            mode={choice.mode}
            showsPlays={choice.sort === "plays"}
          />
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

interface FiltersProps extends ChoiceProps {
  change: (change: Partial<BeatmapSearchChoice>) => void;
}

const Filters = ({ choice, change }: FiltersProps) => {
  const { t } = useI18n();
  const isLoggedIn = useSession() !== null;
  const { length, bpm, onlyNew } = choice;
  const more = [length.min > 0 || length.max < longestLength, bpm.min > 0 || bpm.max < mostBpm, onlyNew];
  const chosen = more.filter(Boolean).length;
  const [isOpen, setOpen] = useState(chosen > 0);
  return (
    <div className="beatmap-search-choices">
      <div className="beatmap-search-main">
        {choice.status === "ranked" && (
          <>
            <ModsChoice choice={choice} />
            <PpSlider
              chosen={choice.pp}
              onChoose={(pp) => {
                change({ pp });
              }}
            />
          </>
        )}
        <StarSlider
          chosen={choice.stars}
          onChoose={(stars) => {
            change({ stars });
          }}
        />
      </div>
      {choice.mode === 3 && (
        <div className="beatmap-search-main beatmap-search-keys">
          <KeysChoice choice={choice} />
        </div>
      )}
      <Loading
        resetKey={String(choice.mode)}
        placeholder={<StylePlaceholder mode={choice.mode} />}
        failed={null}
      >
        <StyleChoice key={choice.mode} choice={choice} />
      </Loading>
      <details
        className="beatmap-search-more"
        open={isOpen}
        onToggle={(event) => {
          setOpen(event.currentTarget.open);
        }}
      >
        <summary>
          <i className="fa-solid fa-sliders" aria-hidden="true" /> {t("More filters")}
          {chosen > 0 && <span className="beatmap-search-chosen">{chosen}</span>}
        </summary>
        <div className="beatmap-search-main">
          {isLoggedIn && (
            <Toggle choice={choice} on={{ onlyNew: true }} off={{ onlyNew: false }} isOn={onlyNew}>
              {t("Not played yet")}
            </Toggle>
          )}
          <LengthSlider
            chosen={length}
            onChoose={(next) => {
              change({ length: next });
            }}
          />
          <BpmSlider
            chosen={bpm}
            onChoose={(next) => {
              change({ bpm: next });
            }}
          />
        </div>
      </details>
    </div>
  );
};

const modsNames: Record<ModsForPp, string> = { 0: "NM", 16: "HR", 64: "DT", 72: "HDDT" };

const ModsChoice = ({ choice }: ChoiceProps) => {
  const { t } = useI18n();
  return (
    <div className="choice-group choice-group-inset" role="group" aria-label={t("Mods")}>
      {[undefined, ...modsForPp].map((mods) => (
        <ChoiceLink
          key={mods ?? "any"}
          {...addressWith(choice, { mods })}
          chosen={mods === choice.mods}
          className="choice"
        >
          {mods === undefined ? t("Any mods") : modsNames[mods]}
        </ChoiceLink>
      ))}
    </div>
  );
};

const KeysChoice = ({ choice }: ChoiceProps) => {
  const { t } = useI18n();
  return (
    <div className="choice-group choice-group-inset" role="group" aria-label={t("Keys")}>
      {[undefined, ...searchedKeyCounts].map((keys) => (
        <ChoiceLink
          key={keys ?? "all"}
          {...addressWith(choice, { keys })}
          chosen={keys === choice.keys}
          className="choice"
        >
          {keys === undefined ? t("All") : `${keys}K`}
        </ChoiceLink>
      ))}
    </div>
  );
};

const Statuses = ({ choice }: ChoiceProps) => {
  const { t } = useI18n();
  const { status } = choice;
  return (
    <div className="beatmap-search-statuses">
      <div className="tabs" role="group" aria-label={t("Status")}>
        <ChoiceLink
          {...addressWith(choice, { status: "ranked" })}
          chosen={status === "ranked"}
          className="tab"
        >
          <StatusIcon status={2} /> {t("Ranked")}
        </ChoiceLink>
        <ChoiceLink
          {...addressWith(choice, {
            status: "loved",
            mods: undefined,
            pp: { min: 0, max: mostPp },
          })}
          chosen={status === "loved"}
          className="tab"
        >
          <StatusIcon status={5} /> {t("Loved")}
        </ChoiceLink>
      </div>
      <Toggle
        choice={choice}
        on={{ onlyAkatsuki: true }}
        off={{ onlyAkatsuki: false }}
        isOn={choice.onlyAkatsuki}
      >
        {t("Only on Akatsuki")}
      </Toggle>
    </div>
  );
};

const Sorts = ({ choice }: ChoiceProps) => {
  const { t } = useI18n();
  const names = {
    match: t("Best match"),
    popular: t("Most farmed"),
    pp: t("Most pp"),
    newest: t("Newest"),
    plays: t("Most played"),
  } as const;
  return (
    <div className="choice-group choice-group-inset" role="group" aria-label={t("Sorted by")}>
      {sortsOf(choice).map((sort) => (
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
