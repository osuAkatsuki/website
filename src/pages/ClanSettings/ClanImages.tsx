import { useState } from "react";
import type { ClanImageRefusal, OwnClan } from "#/api/clans";
import { ImageForm } from "#/components/ImageForm";
import { useFailureMessage, useMessages } from "#/components/Messages";
import { PreviewImage } from "#/components/PreviewImage";
import { useClanImageRefusals } from "#/components/useClanImageRefusals";
import { may } from "#/domain/privileges";
import { useI18n } from "#/i18n/I18n";
import { useSaveClanBackground, useSaveClanIcon } from "#/queries/clans";
import { usePlayer } from "#/queries/session";
import "#/styles/buttons.css";
import "#/styles/image-settings.css";

/** How big the clan's page shows the icon, at most. */
const iconSide = 138;

/** The clan's icon and background. Owners without Akatsuki+ can still remove a background that they had before. */
export const ClanImages = ({ clan: { icon, background_urls: background } }: { clan: OwnClan }) => {
  const { t } = useI18n();
  const mayHaveBackground = may(usePlayer(), "haveClanBackground");
  const [saveIcon, saveBackground] = [useSaveClanIcon(), useSaveClanBackground()];
  return (
    <>
      <ClanImage title={t("Icon")} saved={icon} side={iconSide} save={saveIcon} />
      {(mayHaveBackground || background) && (
        <ClanImage
          title={t("Background")}
          saved={background?.small ?? ""}
          save={saveBackground}
          onlyRemove={!mayHaveBackground}
        />
      )}
    </>
  );
};

interface ClanImageProps {
  title: string;
  /** The address of the image that the clan has, or nothing */
  saved: string;
  side?: number;
  save: ReturnType<typeof useSaveClanIcon>;
  onlyRemove?: boolean;
}

const ClanImage = ({ title, saved, side, save, onlyRemove = false }: ClanImageProps) => {
  const { t } = useI18n();
  const { show } = useMessages();
  const showFailure = useFailureMessage<ClanImageRefusal>(useClanImageRefusals());
  const [chosen, setChosen] = useState("");
  const shown = chosen || saved;
  const saveImage = (image: File | null) => {
    save.mutate(image, {
      onSuccess: () => {
        setChosen("");
        show("success", t("Clan Settings have been saved."));
      },
      onError: showFailure,
    });
  };
  return (
    <section className="info-card image-settings">
      <h2>{title}</h2>
      <div className="image-preview background-preview">
        {shown ? <PreviewImage url={shown} {...(side && { side })} /> : t("No image selected")}
      </div>
      {!onlyRemove && <ImageForm onPreview={setChosen} busy={save.isPending} onSave={saveImage} />}
      {saved && (
        <button
          type="button"
          className="btn-secondary btn-small"
          disabled={save.isPending}
          onClick={() => {
            saveImage(null);
          }}
        >
          <i className="fa-solid fa-times" aria-hidden="true" />
          {t("Remove")}
        </button>
      )}
    </section>
  );
};
