import type { Clan } from "#/api/clans";
import { Membership } from "./Membership";
import "#/styles/hero.css";
import "#/styles/cards.css";
import "./ClanHero.css";

/** The clan's icon, tag, name and description, and what one can do about being in it. */
export const ClanHero = ({ clan }: { clan: Clan }) => (
  <div className="hero-section">
    <div className="hero-content">
      {clan.icon && <img src={clan.icon} alt="" className="clan-icon" width="96" height="96" />}
      {clan.tag && <p className="clan-hero-tag">[{clan.tag}]</p>}
      <h1 className="page-title">{clan.name}</h1>
      {clan.description && <p className="page-tagline">{clan.description}</p>}
      <Membership clan={clan} />
    </div>
  </div>
);
