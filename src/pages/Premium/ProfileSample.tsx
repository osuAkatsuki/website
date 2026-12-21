import { useState } from "react";
import type { SessionUser } from "#/api/session";
import { avatarUrl, guestAvatarUrl } from "#/domain/urls";
import { RichText, useI18n } from "#/i18n/I18n";
import "#/styles/choice-group.css";
import "./ProfileSample.css";

interface ProfileSampleProps {
  /** Nobody if they aren't logged in */
  player: SessionUser | null;
}

/** The top of a player's own profile, with and without what Akatsuki+ adds to it. */
export const ProfileSample = ({ player }: ProfileSampleProps) => {
  const { t } = useI18n();
  const [isMember, setIsMember] = useState(true);
  return (
    <figure className="premium-sample">
      <div className={`sample-profile${isMember ? " sample-profile-plus" : ""}`}>
        <img
          src={player ? avatarUrl(player.id) : guestAvatarUrl}
          alt=""
          className="sample-avatar"
          width="92"
          height="92"
        />
        <div className="sample-identity">
          <div className="sample-name">
            {player?.username ?? t("Your name")}
            <span className="sample-title sample-extra">Akatsuki+</span>
          </div>
          <div className="sample-badges sample-extra">
            <span>
              <i className="fa-solid fa-heart" aria-hidden="true" /> Akatsuki+
            </span>
            <span>
              <i className="fa-solid fa-moon" aria-hidden="true" /> {t("Night owl")}
            </span>
          </div>
        </div>
      </div>
      <figcaption>
        <span>{t("Your profile")}</span>
        <span className="choice-group choice-group-inset" role="group" aria-label={t("Your profile")}>
          {[false, true].map((choice) => (
            <button
              key={String(choice)}
              type="button"
              className={`choice${choice === isMember ? " active" : ""}`}
              aria-pressed={choice === isMember}
              onClick={() => {
                setIsMember(choice);
              }}
            >
              {choice ? <RichText text="With Akatsuki<sup>+</sup>" /> : t("Without")}
            </button>
          ))}
        </span>
      </figcaption>
    </figure>
  );
};
