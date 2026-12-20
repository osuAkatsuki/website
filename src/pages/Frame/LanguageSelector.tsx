import { type KeyboardEvent, useRef, useState } from "react";
import { Flag } from "#/components/Flag";
import { isLanguageCode, languageByCode, type LanguageCode, languages } from "#/domain/languages";
import { chooseLanguage } from "#/i18n/currentLanguage";
import { useI18n } from "#/i18n/I18n";
import "./LanguageSelector.css";

/** The list is the browser's own, invisible on top of the flag and the name of the language. */
export const LanguageSelector = () => {
  const { t, language } = useI18n();
  const [selected, setSelected] = useState(language);
  // Typing in the closed list changes it with every letter and arrow key, so "sv" for Svenska would stop at
  // Suomi. After such a key, the page waits for Enter, or until the focus moves on.
  const typing = useRef(false);
  const { name, country } = languageByCode(selected);

  const apply = (chosen: LanguageCode) => {
    if (chosen !== language) chooseLanguage(chosen);
  };
  const handleKey = (event: KeyboardEvent) => {
    typing.current = event.key !== "Enter";
    if (event.key === "Enter") apply(selected);
    if (event.key === "Escape") setSelected(language);
  };

  return (
    <div id="language-selector">
      <Flag country={country} className="new-flag fixed--flag--margin" decorative />
      <span>{name}</span> <i className="fa-solid fa-caret-down" />
      <select
        aria-label={t("Language")}
        value={selected}
        onPointerDown={() => {
          typing.current = false;
        }}
        onKeyDown={handleKey}
        onChange={(event) => {
          if (!isLanguageCode(event.target.value)) return;
          setSelected(event.target.value);
          if (!typing.current) apply(event.target.value);
        }}
        onBlur={() => {
          apply(selected);
        }}
      >
        {languages.map((option) => (
          <option key={option.code} value={option.code} lang={option.code}>
            {option.name}
          </option>
        ))}
      </select>
    </div>
  );
};
