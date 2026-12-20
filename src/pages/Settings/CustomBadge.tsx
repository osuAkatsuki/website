import { useState } from "react";
import type { Settings } from "#/api/settings";
import { EveryIcon } from "#/components/EveryIcon";
import { iconClasses } from "#/domain/badges";
import { iconListUrl } from "#/domain/urls";
import { RichText, useI18n } from "#/i18n/I18n";
import { Toggle } from "./Toggle";
import "./CustomBadge.css";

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
    <>
      <h2 className="ui medium header">{t("Custom badge")}</h2>
      <div className="ui warning message badge">
        <RichText text="<b>Keep your badge friendly, and don't use it to look like somebody else.</b> Otherwise you'll be silenced, and can't change your badge anymore." />
      </div>
      <Toggle label={t("Enable")} name="badge_shown" defaultChecked={shown} onChange={setShown} />
      <div className="little top margin" hidden={!shown}>
        <p>
          <a href={iconListUrl}>{t("Icon reference")}</a>
        </p>
        <div className="ui two column center aligned grid" style={{ marginTop: 0 }}>
          <div className="column">
            <EveryIcon placeholder={<Preview icon="" />}>
              <Preview icon={icon} />
            </EveryIcon>
            <br />
            <b>{name}</b>
          </div>
          <div className="column">
            <p>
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
            </p>
            <p>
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
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

const Preview = ({ icon }: { icon: string }) => (
  <i
    className={`circular ${iconClasses(icon)} big icon`}
    style={{ justifyContent: "center", display: "inline-flex" }}
  />
);
