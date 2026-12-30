import type { CSSProperties } from "react";
import type { Clan } from "#/api/clans";
import "./ClanCrest.css";

/** The clan's icon. Many clans have none, so there's a crest with their tag behind it, in a colour of their own. */
export const ClanCrest = ({ clan: { id, name, tag, icon } }: { clan: Clan }) => {
  const letters = tag || name.slice(0, 2);
  return (
    <div
      className="clan-crest"
      style={{ "--clan-hue": clanHue(id), "--letters": widthInLetters(letters) } as CSSProperties}
    >
      <span aria-hidden="true">{letters}</span>
      {icon && <img src={icon} alt="" className="clan-icon" />}
    </div>
  );
};

/** Emoji are wider than all letters. */
const widthInLetters = (text: string): number =>
  Array.from(text, (letter) => (/\p{Extended_Pictographic}/u.test(letter) ? 1.4 : 1)).reduce<number>(
    (total, width) => total + width,
    0,
  );

/** Neighbouring ids get colours that are far apart, between blue and red, which fit the website's. */
export const clanHue = (id: number): number => 190 + ((id * 61) % 170);
