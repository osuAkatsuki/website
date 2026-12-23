import { useId, useState } from "react";
import type { BeatmapSearchChoice } from "#/api/beatmapSearch";
import type { BeatmapTag } from "#/api/beatmapTags";
import { ChoiceLink } from "#/components/ChoiceLink";
import { formatNumber } from "#/domain/format";
import type { Mode } from "#/domain/modes";
import { mostTags } from "#/domain/searches";
import { useI18n } from "#/i18n/I18n";
import { useBeatmapTags } from "#/queries/beatmapTags";
import { addressWith } from "./address";
import "./StyleChoice.css";

/** What players look for most, by the names of osu!'s tags */
const mainTags: Record<Mode, readonly string[]> = {
  0: [
    "skillset/jumps",
    "skillset/streams",
    "skillset/tech",
    "skillset/alt",
    "skillset/precision",
    "skillset/reading",
  ],
  1: ["expression/simple", "skillset/streams", "streams/speed", "streams/bursts", "streams/stamina"],
  2: ["expression/simple", "tech/jump", "skillset/streams", "skillset/precision"],
  3: [
    "style/jumpstream",
    "style/chordjack",
    "skillset/speedjack",
    "streams/stamina",
    "skillset/tech",
    "style/LN coordination",
  ],
};

/** Returns the two parts of a name such as "skillset/tech". */
const partsOf = (name: string): [group: string, name: string] => {
  const [group = "", ...rest] = name.split("/");
  return [group, rest.join("/")];
};

/** The name of a tag without its group. osu! only has them in English. */
export const tagName = (name: string) => partsOf(name)[1];

interface ChoiceProps {
  choice: BeatmapSearchChoice;
}

/** What a beatmap has to be like, by osu!'s tags: the main ones, and a list of all others. */
export const StyleChoice = ({ choice }: ChoiceProps) => {
  const { t } = useI18n();
  const tags = useBeatmapTags(choice.mode);
  const [isOpen, setOpen] = useState(false);
  const listId = useId();
  if (tags.length === 0) return null;
  const main = mainTags[choice.mode].flatMap((name) => tags.find((tag) => tag.name === name) ?? []);
  const others = tags.filter(({ id }) => choice.tags.includes(id) && !main.some((tag) => tag.id === id));
  return (
    <>
      <div className="style-choice" role="group" aria-label={t("Style")}>
        <span className="style-choice-label">{t("Style")}</span>
        {[...main, ...others].map((tag) => (
          <TagLink key={tag.id} choice={choice} tag={tag} className="style-tag">
            {tagName(tag.name)}
          </TagLink>
        ))}
        <button
          type="button"
          className="style-tag style-more"
          aria-expanded={isOpen}
          aria-controls={listId}
          onClick={() => {
            setOpen(!isOpen);
          }}
        >
          {t("More styles")}{" "}
          <i className={`fa-solid fa-chevron-${isOpen ? "up" : "down"}`} aria-hidden="true" />
        </button>
      </div>
      <div id={listId} hidden={!isOpen}>
        {isOpen && <AllTags choice={choice} tags={tags} />}
      </div>
    </>
  );
};

/** As high as the choice, for while it's loading. */
export const StylePlaceholder = ({ mode }: { mode: Mode }) => {
  const { t } = useI18n();
  return (
    <div className="style-choice style-placeholder" aria-hidden="true">
      <span className="style-choice-label">{t("Style")}</span>
      {[...mainTags[mode].map(tagName), t("More styles")].map((name) => (
        <span key={name} className="style-tag">
          {name}
        </span>
      ))}
    </div>
  );
};

const AllTags = ({ choice, tags }: ChoiceProps & { tags: readonly BeatmapTag[] }) => {
  const { t } = useI18n();
  const [text, setText] = useState("");
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const found = tags.filter(({ name, description }) =>
    words.every((word) => `${name} ${description}`.toLowerCase().includes(word)),
  );
  const groups = Map.groupBy(found, ({ name }) => partsOf(name)[0]);
  return (
    <div className="style-list">
      <input
        type="search"
        value={text}
        placeholder={t("Search styles")}
        aria-label={t("Search styles")}
        onChange={(event) => {
          setText(event.target.value);
        }}
      />
      {choice.tags.length >= mostTags && (
        <p className="style-limit">
          {t("You can choose three styles at once. Remove one to choose another.")}
        </p>
      )}
      <div className="style-groups">
        {found.length === 0 && <p className="style-none">{t("No styles found.")}</p>}
        {[...groups].map(([group, those]) => (
          <section key={group}>
            <h2>{group}</h2>
            <div className="style-group">
              {those.map((tag) => (
                <TagLink key={tag.id} choice={choice} tag={tag} className="style-row">
                  <b>{tagName(tag.name)}</b>
                  <span className="style-count">{formatNumber(tag.beatmaps)}</span>
                  <span className="style-description">{tag.description}</span>
                </TagLink>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};

interface TagLinkProps extends ChoiceProps {
  tag: BeatmapTag;
  className: string;
  children: React.ReactNode;
}

const TagLink = ({ choice, tag, className, children }: TagLinkProps) => {
  const isChosen = choice.tags.includes(tag.id);
  const tags = isChosen ? choice.tags.filter((id) => id !== tag.id) : [...choice.tags, tag.id];
  return (
    <ChoiceLink
      {...addressWith(choice, { tags })}
      chosen={isChosen}
      available={tags.length <= mostTags}
      className={className}
      title={tag.description}
    >
      {children}
    </ChoiceLink>
  );
};
