import { useState } from "react";
import type { Settings } from "#/api/settings";
import { iconClasses } from "#/domain/badges";
import { iconListUrl } from "#/domain/urls";
import { RichText, useI18n } from "#/i18n/I18n";
import { Toggle } from "./Toggle";
import "#/styles/player-icons.css";
import "./CustomBadge.css";
import { MessageBar } from "#/components/Messages";

interface CustomBadgeProps {
  badge: Settings["custom_badge"];
}

/** Icons are called the same in every language. */
const iconExamples = "plane, left chevron, hand spock...";

/** What supporters can have next to their name. It's shown here while they change it. */
export const CustomBadge = ({ badge }: CustomBadgeProps) => {
  const { t } = useI18n();
  const [shown, setShown] = useState(badge.show ?? false);
  const [icon, setIcon] = useState(badge.icon);
  const [name, setName] = useState(badge.name);
  return (
    <section className="info-card">
      <h2>{t("Custom badge")}</h2>
      <MessageBar type="warning">
        <RichText text="<b>Keep your badge friendly, and don't use it to look like somebody else.</b> Otherwise you'll be silenced, and can't change your badge anymore." />
      </MessageBar>
      <Toggle label={t("Enable")} name="badge_shown" defaultChecked={shown} onChange={setShown} />
      <div hidden={!shown}>
        <p>
          <a href={iconListUrl}>{t("Icon reference")}</a>
        </p>
        <div className="badge-fields">
          <div className="badge-preview">
            <i className={`player-icon circular ${iconClasses(icon)} big`} />
            <b>{name}</b>
          </div>
          <div>
            <div className="field">
              <input
                aria-label={t("Icon")}
                type="text"
                name="badge_icon"
                placeholder={iconExamples}
                value={icon}
                onChange={(event) => {
                  setIcon(event.target.value);
                }}
              />
            </div>
            <div className="field">
              <input
                aria-label={t("Name")}
                type="text"
                name="badge_name"
                placeholder={t("Night owl, streamer, snack expert...")}
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/** What players see instead if staff took their badge away. */
export const RevokedBadge = () => {
  const { t } = useI18n();
  return (
    <section className="info-card">
      <h2>{t("Custom badge")}</h2>
      <p>{t("Your custom badge privileges have been revoked by an Administrator.")}</p>
    </section>
  );
};
