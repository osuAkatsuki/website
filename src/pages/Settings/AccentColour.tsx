import { useState } from "react";
import { withSixDigits } from "#/domain/colours";
import { useI18n } from "#/i18n/I18n";
import { Toggle } from "./Toggle";
import "./AccentColour.css";

/** What the browser's colour picker begins with: about what profiles have without a colour of their own. */
const usualColour = "#8b7cff";

/** The colour of the chart, the bars and the pp on the profiles of players with Akatsuki+. `saved` is empty without one. */
export const AccentColour = ({ saved }: { saved: string }) => {
  const { t } = useI18n();
  const [shown, setShown] = useState(saved !== "");
  return (
    <section className="info-card">
      <h2>{t("Profile colour")}</h2>
      <Toggle label={t("Enable")} name="accent_shown" defaultChecked={shown} onChange={setShown} />
      <label className="accent-field" hidden={!shown}>
        <input type="color" name="accent_colour" defaultValue={withSixDigits(saved || usualColour)} />
        {t("For the chart, the bars and the pp on your profile")}
      </label>
    </section>
  );
};
