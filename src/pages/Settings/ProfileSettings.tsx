import { Link } from "@tanstack/react-router";
import { useState } from "react";
import type { SessionUser } from "#/api/session";
import type { Settings } from "#/api/settings";
import { Field } from "#/components/Field";
import { Form } from "#/components/Form";
import { useFailureMessage, useMessages } from "#/components/Messages";
import { SelectField } from "#/components/SelectField";
import { SettingsLayout } from "#/components/SettingsLayout";
import { SubmitButton } from "#/components/SubmitButton";
import { usualLeaderboardSize } from "#/domain/leaderboards";
import { modeNames, modes } from "#/domain/modes";
import { may } from "#/domain/privileges";
import { useI18n } from "#/i18n/I18n";
import { usePlayer } from "#/queries/session";
import { useSaveSettings, useSettings } from "#/queries/settings";
import { AccentColour } from "./AccentColour";
import { CustomBadge, RevokedBadge } from "./CustomBadge";
import { PlayStyles } from "./PlayStyles";
import { Toggle } from "./Toggle";

export const ProfileSettings = () => {
  const { t } = useI18n();
  const { show } = useMessages();
  const showFailure = useFailureMessage({});
  const player = usePlayer();
  const settings = useSettings();
  const save = useSaveSettings();
  const [playStyle, setPlayStyle] = useState(settings.play_style);
  /** Without it, the API can't save one yet. */
  const canHaveAccent = may(player, "haveAccentColour") && settings.accent_colour !== undefined;
  const isBadgeRevoked = settings.may_have_custom_badge === false;

  return (
    <SettingsLayout title={t("Settings")} player={player}>
      <Form
        fields={[
          "favourite_mode",
          "user_title",
          "leaderboard_size",
          "badge_icon",
          "badge_name",
          "accent_colour",
        ]}
        checkboxes={["vanilla_pp_leaderboards", "badge_shown", "accent_shown"]}
        busy={save.isPending}
        onSubmit={(entered) => {
          const badge = { show: entered.badge_shown, icon: entered.badge_icon, name: entered.badge_name };
          const changed = {
            favourite_mode: Number(entered.favourite_mode),
            user_title: entered.user_title,
            play_style: playStyle,
            vanilla_pp_leaderboards: entered.vanilla_pp_leaderboards,
            ...(may(player, "chooseLeaderboardSize") && {
              leaderboard_size: Number(entered.leaderboard_size) || usualLeaderboardSize,
            }),
            ...(canHaveAccent && { accent_colour: entered.accent_shown ? entered.accent_colour : "" }),
            ...(may(player, "haveCustomBadge") && !isBadgeRevoked && { custom_badge: badge }),
          };
          save.mutate(changed, {
            onSuccess: () => {
              show("success", t("Your new settings have been saved."));
            },
            onError: showFailure,
          });
        }}
      >
        <General player={player} settings={settings} />
        {canHaveAccent && <AccentColour saved={settings.accent_colour ?? ""} />}
        {may(player, "haveCustomBadge") &&
          (isBadgeRevoked ? <RevokedBadge /> : <CustomBadge badge={settings.custom_badge} />)}
        <section className="info-card">
          <h2>{t("Playstyle")}</h2>
          <PlayStyles chosen={playStyle} onChange={setPlayStyle} />
        </section>
        <SubmitButton>{t("Save")}</SubmitButton>
      </Form>
    </SettingsLayout>
  );
};

const General = ({ player, settings }: { player: SessionUser; settings: Settings }) => {
  const { t } = useI18n();
  return (
    <section className="info-card">
      <h2>{t("General")}</h2>
      <Field
        label={<Link to="/settings/username">{t("Username")}</Link>}
        name="username"
        type="text"
        value={player.username}
        disabled
      />
      <Field
        label={<Link to="/settings/password">{t("Email address")}</Link>}
        name="email"
        type="email"
        value={settings.email}
        disabled
      />
      {may(player, "chooseLeaderboardSize") && (
        <Field
          label={t("Leaderboard size (In-Game)")}
          name="leaderboard_size"
          type="number"
          min={1}
          max={1000}
          defaultValue={settings.leaderboard_size ?? usualLeaderboardSize}
          placeholder="1-1000"
        />
      )}
      <SelectField label={t("Favourite mode")} name="favourite_mode" defaultValue={settings.favourite_mode}>
        {modes.map((mode) => (
          <option key={mode} value={mode}>
            {modeNames[mode]}
          </option>
        ))}
      </SelectField>
      <SelectField label={t("User Title")} name="user_title" defaultValue={settings.user_title.id}>
        <option value="">{t("No title")}</option>
        {settings.eligible_titles.map(({ id, title }) => (
          <option key={id} value={id}>
            {title}
          </option>
        ))}
      </SelectField>
      <div className="field">
        <Toggle
          label={t("Vanilla PP Leaderboards")}
          title={t("Enabling this will display PP leaderboards for vanilla game modes.")}
          name="vanilla_pp_leaderboards"
          defaultChecked={settings.vanilla_pp_leaderboards}
        />
      </div>
    </section>
  );
};
