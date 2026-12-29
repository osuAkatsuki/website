import { Link, useNavigate } from "@tanstack/react-router";
import {
  type KeyboardEvent,
  type RefObject,
  type SubmitEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { useDebouncedValue } from "#/components/useDebouncedValue";
import { chosenAfterKey, isSearchKey, mostResults } from "#/domain/search";
import { smallAvatarUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { usePlayerSearch } from "#/queries/players";
import "./PlayerSearch.css";

/** Long enough to finish most names, and short enough that it feels immediate, in milliseconds */
const typingPause = 300;

/**
 * Finds a player by name. The focus stays in the field: the arrow keys choose a result, and Enter opens it, or the
 * profile of whoever was typed.
 */
export const PlayerSearch = () => {
  const { t } = useI18n();
  const navigate = useNavigate();
  const field = useRef<HTMLInputElement>(null);
  const id = useId();
  const [name, setName] = useState("");
  const [open, setOpen] = useState(false);
  const [chosenId, setChosenId] = useState<number>();
  const typed = name.trim();
  const searched = useDebouncedValue(typed, typingPause);
  // An empty field has no results right away, and nobody needs any after leaving or choosing.
  const found = usePlayerSearch(open && typed ? searched : "")?.slice(0, mostResults);
  useSearchKey(field);

  const players = found ?? [];
  const chosen = players.findIndex((player) => player.id === chosenId);
  const optionId = (index: number) => `${id}-${index}`;

  const close = () => {
    setOpen(false);
    setChosenId(undefined);
  };

  const openProfile = (event: SubmitEvent) => {
    event.preventDefault();
    const user = chosen === -1 ? typed : String(chosenId);
    if (!user) return;
    close();
    void navigate({ to: "/u/$user", params: { user } });
  };

  const handleKey = (event: KeyboardEvent) => {
    if (event.key === "Escape") field.current?.blur();
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    // It would also move the cursor.
    event.preventDefault();
    setChosenId(players[chosenAfterKey(event.key, chosen, players.length)]?.id);
  };

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- it only notices when the focus leaves the search
    <form
      method="post"
      role="search"
      className="player-search"
      onSubmit={openProfile}
      onFocus={() => {
        setOpen(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
    >
      <div className="player-search-field">
        <input
          ref={field}
          type="text"
          name="player"
          role="combobox"
          aria-label={t("Looking for someone?")}
          aria-expanded={players.length > 0}
          aria-controls={id}
          aria-autocomplete="list"
          aria-activedescendant={chosen === -1 ? undefined : optionId(chosen)}
          placeholder={t("Looking for someone?")}
          autoComplete="off"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setChosenId(undefined);
            setOpen(true);
          }}
          onKeyDown={handleKey}
        />
        <i className="fa-solid fa-magnifying-glass" />
      </div>
      {players.length > 0 && (
        <div id={id} className="player-search-results" role="listbox" aria-label={t("Player")}>
          {players.map((player, index) => (
            <Link
              key={player.id}
              id={optionId(index)}
              className={`player-search-result${index === chosen ? " active" : ""}`}
              role="option"
              aria-selected={index === chosen}
              tabIndex={-1}
              to="/u/$user"
              params={{ user: String(player.id) }}
              activeProps={{}}
              onClick={close}
            >
              <img src={smallAvatarUrl(player.id)} alt="" />
              {player.username}
            </Link>
          ))}
        </div>
      )}
      {searched === typed && found?.length === 0 && (
        <div className="player-search-results">
          <div className="player-search-nothing" role="status">
            <b>{t("No Results")}</b>
            <div>{t("Your search returned no results")}</div>
          </div>
        </div>
      )}
    </form>
  );
};

/** Moves the focus to a field when somebody presses S, unless they're typing. It can't get to one that isn't shown. */
const useSearchKey = (field: RefObject<HTMLInputElement | null>) => {
  useEffect(() => {
    const handleKey = (event: globalThis.KeyboardEvent) => {
      const { target, ctrlKey, metaKey, altKey } = event;
      if (!isSearchKey(event) || ctrlKey || metaKey || altKey) return;
      if (target instanceof Element && target.closest("input, select, textarea, [contenteditable]")) return;
      event.preventDefault();
      field.current?.focus();
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
    };
  }, [field]);
};
