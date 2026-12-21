import { type CSSProperties, useState } from "react";
import type { Clan } from "#/api/clans";
import "./ClanCrest.css";

/**
 * The clan's icon. Many clans have none, and others have one on a website that's gone, so there's always a crest with
 * their tag behind it, in a colour of their own.
 */
export const ClanCrest = ({ clan: { id, name, tag, icon } }: { clan: Clan }) => {
  const [failed, setFailed] = useState(false);
  const letters = tag || name.slice(0, 2);
  return (
    <div
      className="clan-crest"
      style={{ "--clan-hue": clanHue(id), "--letters": Array.from(letters).length } as CSSProperties}
    >
      <span aria-hidden="true">{letters}</span>
      {icon && !failed && (
        <img
          src={icon}
          alt=""
          // The server's page may have tried to load it before React was there to hear that it failed.
          ref={(image) => {
            if (image?.complete && image.naturalWidth === 0) setFailed(true);
          }}
          onError={() => {
            setFailed(true);
          }}
        />
      )}
    </div>
  );
};

/** Neighbouring ids get colours that are far apart, between blue and red, which fit the website's. */
export const clanHue = (id: number): number => 190 + ((id * 61) % 170);
