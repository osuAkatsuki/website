import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { useEarlySubmit } from "#/components/earlySubmits";
import { longestSearch } from "#/domain/searches";
import { useI18n } from "#/i18n/I18n";
import "./SearchField.css";

/** Long enough to finish most words, and short enough that it feels immediate, in milliseconds */
const pause = 300;

interface SearchFieldProps {
  searched: string;
  /** Is called when nothing was typed for a moment, or with Enter. */
  onSearch: (text: string) => void;
}

/** A text field that searches while somebody types. */
export const SearchField = ({ searched, onSearch }: SearchFieldProps) => {
  const { t } = useI18n();
  const [text, setText] = useState(searched);
  const [lastSearched, setLastSearched] = useState(searched);
  // It can also change without the field, such as by going back. What's being typed stays.
  if (searched !== lastSearched) {
    setLastSearched(searched);
    if (searched !== text.trim()) setText(searched);
  }
  const input = useRef<HTMLInputElement>(null);
  // Somebody can type before our scripts are there. React would replace that with what was searched.
  useLayoutEffect(() => {
    if (input.current) setText(input.current.value);
  }, []);
  const early = useEarlySubmit();
  const search = () => {
    if (text.trim() !== searched) onSearch(text.trim());
  };
  const searchAfterPause = useEffectEvent(search);
  useEffect(() => {
    const timer = setTimeout(() => {
      searchAfterPause();
    }, pause);
    return () => {
      clearTimeout(timer);
    };
  }, [text]);
  return (
    <form
      {...early}
      method="post"
      className="beatmap-search-field"
      role="search"
      aria-label={t("Search beatmaps")}
      onSubmit={(event) => {
        event.preventDefault();
        search();
      }}
    >
      <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
      <input
        ref={input}
        type="search"
        name="q"
        value={text}
        placeholder={t("Artist, title, mapper or difficulty")}
        aria-label={t("Search beatmaps")}
        maxLength={longestSearch}
        onChange={(event) => {
          setText(event.target.value);
        }}
      />
    </form>
  );
};
