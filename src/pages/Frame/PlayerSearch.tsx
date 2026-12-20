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
import { chosenAfterKey, isSearchKey, mostResults } from "#/domain/search";
import { avatarUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { usePlayerSearch } from "#/queries/players";
import "./PlayerSearch.css";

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
  const found = usePlayerSearch(name)?.slice(0, mostResults);
  useSearchKey(field);

  // The answer for the last letter can come after somebody has chosen, with the player somewhere else or gone.
  const players = open ? (found ?? []) : [];
  const chosen = players.findIndex((player) => player.id === chosenId);
  const optionId = (index: number) => `${id}-${index}`;

  const close = () => {
    setOpen(false);
    setChosenId(undefined);
  };

  const openProfile = (event: SubmitEvent) => {
    event.preventDefault();
    const user = chosen === -1 ? name.trim() : String(chosenId);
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
      className="ui search"
      onSubmit={openProfile}
      onFocus={() => {
        setOpen(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
    >
      <div className="ui icon input">
        <input
          ref={field}
          className="prompt"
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
        <i className="blue search link icon" />
      </div>
      {players.length > 0 && (
        <div id={id} className="results transition visible" role="listbox" aria-label={t("Player")}>
          {players.map((player, index) => (
            <Link
              key={player.id}
              id={optionId(index)}
              className={`result${index === chosen ? " active" : ""}`}
              role="option"
              aria-selected={index === chosen}
              tabIndex={-1}
              to="/u/$user"
              params={{ user: String(player.id) }}
              activeProps={{}}
              onClick={close}
            >
              <div className="image">
                <img src={avatarUrl(player.id)} alt="" />
              </div>
              <div className="content">
                <div className="title">{player.username}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
      {open && found?.length === 0 && (
        <div className="results transition visible">
          <div className="message" role="status">
            <div className="header">{t("No Results")}</div>
            <div className="description">{t("Your search returned no results")}</div>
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
