import { useState } from "react";
import type { BackgroundRefusal } from "#/api/personalisation";
import type { Background } from "#/api/profile";
import type { SessionUser } from "#/api/session";
import { BackgroundPicture } from "#/components/BackgroundPicture";
import { customProperty } from "#/components/customProperty";
import { Form } from "#/components/Form";
import { ImageInput, SaveButton } from "#/components/ImageForm";
import { useFailureMessage, useMessages } from "#/components/Messages";
import { ProfileHero } from "#/components/ProfileHero";
import { SettingsLayout } from "#/components/SettingsLayout";
import { useImageRefusals } from "#/components/useImageRefusals";
import { withSixDigits } from "#/domain/colours";
import { nameWidth } from "#/domain/names";
import { useI18n } from "#/i18n/I18n";
import { useSaveBackground } from "#/queries/personalisation";
import { useProfile } from "#/queries/profile";
import { usePlayer } from "#/queries/session";
import "#/styles/choice-group.css";
import "./BackgroundSettings.css";

/** What the browser's colour picker begins with */
const usualColour = "#4a2a6a";

const kinds = ["none", "image", "colour"] as const;
type Kind = (typeof kinds)[number];

const kindOf = (background: Background | null | undefined): Kind => {
  if (!background) return "none";
  return background.urls ? "image" : "colour";
};

export const BackgroundSettings = () => {
  const { t } = useI18n();
  const player = usePlayer();
  const { background } = useProfile(player.id);
  return (
    <SettingsLayout title={t("Profile background")} player={player}>
      <BackgroundCard player={player} saved={background} />
    </SettingsLayout>
  );
};

interface BackgroundCardProps {
  player: SessionUser;
  saved: Background | null | undefined;
}

/** Shows the top of the player's profile with what they choose, before it's saved. */
const BackgroundCard = ({ player, saved }: BackgroundCardProps) => {
  const { t } = useI18n();
  const { show } = useMessages();
  const save = useSaveBackground();
  const showFailure = useFailureMessage<BackgroundRefusal>({
    ...useImageRefusals(),
    supporters_only: t("Requires Akatsuki+"),
    // The input only gives colours that are one.
    wrong_colour: undefined,
  });
  const savedKind = kindOf(saved);
  const savedColour = withSixDigits(saved?.colour ?? "").toLowerCase();
  const [kind, setKind] = useState(savedKind);
  const [colour, setColour] = useState(savedColour || usualColour);
  const [image, setImage] = useState<{ file: File; url: string }>();
  const choose = (file: File | undefined) => {
    // Frees the memory of the one before.
    if (image) URL.revokeObjectURL(image.url);
    setImage(file && { file, url: URL.createObjectURL(file) });
  };

  const chosen = { none: "", image: image?.file, colour }[kind];
  const isNew =
    kind === "image"
      ? image !== undefined
      : kind !== savedKind || (kind === "colour" && colour !== savedColour);
  const picture = image ? (
    <img src={image.url} alt="" className="profile-hero-picture" />
  ) : (
    saved?.urls && <BackgroundPicture urls={saved.urls} className="profile-hero-picture" />
  );
  const names = { none: t("None"), image: t("Image"), colour: t("Solid colour") };
  return (
    <section className="info-card background-settings">
      <ProfileHero
        avatarUrl={player.avatar_urls.large}
        picture={kind === "image" && picture}
        colour={kind === "colour" ? colour : undefined}
      >
        <div className="profile-identity">
          <div className="profile-name" style={customProperty("--name-width", nameWidth(player.username))}>
            {player.username}
          </div>
        </div>
      </ProfileHero>
      <Form
        fields={[]}
        busy={save.isPending}
        onSubmit={() => {
          if (!isNew || chosen === undefined) return;
          save.mutate(chosen, {
            onSuccess: () => {
              if (kind === "image" && image) URL.revokeObjectURL(image.url);
              // Another one can have been chosen since.
              setImage((current) => (current?.file === chosen ? undefined : current));
              show("success", t("Your profile background has been saved."));
            },
            onError: showFailure,
          });
        }}
      >
        <div className="background-choices">
          <div className="choice-group choice-group-inset" role="group" aria-label={t("Background type")}>
            {kinds.map((choice) => (
              <button
                key={choice}
                type="button"
                className={`choice${choice === kind ? " active" : ""}`}
                aria-pressed={choice === kind}
                onClick={() => {
                  setKind(choice);
                }}
              >
                {names[choice]}
              </button>
            ))}
          </div>
          {kind === "image" && <ImageInput onChoose={choose} />}
          {kind === "colour" && (
            <label className="background-colour">
              <input
                type="color"
                // Somebody can have chosen one before our scripts were there.
                ref={(input) => {
                  if (input) setColour(input.value);
                }}
                defaultValue={colour}
                onChange={({ target }) => {
                  setColour(target.value);
                }}
              />
              {t("Choose a colour")}
            </label>
          )}
          <SaveButton disabled={!isNew} />
        </div>
        {kind === "image" && (
          <p className="background-hint">{t("PNG, JPEG, GIF or WebP, up to 10 MB. GIFs stay animated.")}</p>
        )}
      </Form>
    </section>
  );
};
