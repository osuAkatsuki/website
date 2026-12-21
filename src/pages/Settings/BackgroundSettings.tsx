import { type ReactNode, useState } from "react";
import type { BackgroundRefusal } from "#/api/personalisation";
import type { Background } from "#/api/profile";
import { Form } from "#/components/Form";
import { useFailureMessage, useMessages } from "#/components/Messages";
import { SettingsLayout } from "#/components/SettingsLayout";
import { withSixDigits } from "#/domain/colours";
import { type ImageType, imageTypes } from "#/domain/images";
import { may } from "#/domain/privileges";
import { profileBackgroundUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { useSaveBackground } from "#/queries/personalisation";
import { useProfile } from "#/queries/profile";
import { usePlayer } from "#/queries/session";
import { ImageForm } from "./ImageForm";
import { PreviewImage } from "./PreviewImage";
import { useImageRefusals } from "./useImageRefusals";
import "#/styles/buttons.css";
import "./ImageForm.css";
import "./BackgroundSettings.css";

const kinds = { 0: "none", 1: "image", 2: "colour", 3: "gif" } as const;
type Kind = (typeof kinds)[keyof typeof kinds];

const isKind = (value: string): value is Kind => Object.values<string>(kinds).includes(value);

export const BackgroundSettings = () => {
  const { t } = useI18n();
  const player = usePlayer();
  const { background } = useProfile(player.id);
  const [kind, setKind] = useState<Kind | "">(background ? kinds[background.type] : "");
  return (
    <SettingsLayout title={t("Profile background")} player={player}>
      <section className="info-card image-settings">
        <div className="ui form">
          <div className="field">
            <select
              id="background-type"
              aria-label={t("Background type")}
              value={kind}
              onChange={({ target }) => {
                setKind(isKind(target.value) ? target.value : "");
              }}
            >
              <option value="">{t("Background type")}</option>
              <option value="none">{t("None")}</option>
              <option value="image">{t("Image")}</option>
              <option value="colour">{t("Solid colour")}</option>
              {may(player, "haveGifBackground") && <option value="gif">{t("Gif")}</option>}
            </select>
          </div>
        </div>
        {kind && <BackgroundForm key={kind} kind={kind} saved={background} />}
      </section>
    </SettingsLayout>
  );
};

interface BackgroundFormProps {
  kind: Kind;
  saved: Background | null | undefined;
}

const BackgroundForm = ({ kind, saved }: BackgroundFormProps) => {
  const { t } = useI18n();
  const { show } = useMessages();
  const save = useSaveBackground();
  const showFailure = useFailureMessage<BackgroundRefusal>({
    ...useImageRefusals(),
    supporters_only: t("Requires Akatsuki+"),
    // The input only gives colours that are one.
    wrong_colour: undefined,
  });
  const current = saved && kinds[saved.type] === kind ? saved : undefined;
  const busy = save.isPending;
  const handleSave = (background: File | string) => {
    save.mutate(background, {
      onSuccess: () => {
        show("success", t("Your profile background has been saved."));
      },
      onError: showFailure,
    });
  };

  switch (kind) {
    case "none":
      return (
        <ColourForm busy={busy} onSave={handleSave}>
          <input type="hidden" name="colour" value="" />
        </ColourForm>
      );
    case "colour":
      return (
        <ColourForm busy={busy} onSave={handleSave}>
          <label className="colour-field">
            <input type="color" name="colour" defaultValue={withSixDigits(current?.value ?? "#000000")} />
            {t("Choose a colour")}
          </label>
        </ColourForm>
      );
    case "image":
      return <PictureForm types={imageTypes} current={current} busy={busy} onSave={handleSave} />;
    case "gif":
      return <PictureForm types={["image/gif"]} current={current} busy={busy} onSave={handleSave} />;
  }
};

interface ColourFormProps {
  busy: boolean;
  onSave: (colour: string) => void;
  children: ReactNode;
}

const ColourForm = ({ busy, onSave, children }: ColourFormProps) => {
  const { t } = useI18n();
  return (
    <Form
      fields={["colour"]}
      busy={busy}
      onSubmit={({ colour }) => {
        onSave(colour);
      }}
    >
      {children}
      <div className="image-buttons">
        <button type="submit" className="btn-primary btn-small">
          <i className="fa-solid fa-floppy-disk" aria-hidden="true" />
          {t("Save")}
        </button>
      </div>
    </Form>
  );
};

interface PictureFormProps {
  types: readonly ImageType[];
  current: Background | undefined;
  busy: boolean;
  onSave: (image: File) => void;
}

const PictureForm = ({ types, current, busy, onSave }: PictureFormProps) => {
  const { t } = useI18n();
  const [preview, setPreview] = useState(current && profileBackgroundUrl(current.value, current.time));
  return (
    <>
      <div className="image-preview background-preview">
        {preview ? <PreviewImage url={preview} /> : t("No image selected")}
      </div>
      <ImageForm types={types} onPreview={setPreview} busy={busy} onSave={onSave} />
    </>
  );
};
