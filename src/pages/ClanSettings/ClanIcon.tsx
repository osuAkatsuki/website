import { useState } from "react";
import type { ClanIconRefusal } from "#/api/clans";
import { ImageForm } from "#/components/ImageForm";
import { useFailureMessage, useMessages } from "#/components/Messages";
import { PreviewImage } from "#/components/PreviewImage";
import { useClanIconRefusals } from "#/components/useClanIconRefusals";
import { imageTypes } from "#/domain/images";
import { useI18n } from "#/i18n/I18n";
import { useSaveClanIcon } from "#/queries/clans";
import "#/styles/image-settings.css";

/** How big the clan's page shows the icon, at most. */
const iconSide = 138;

/** Uploads a picture as the clan's icon. */
export const ClanIcon = ({ icon }: { icon: string }) => {
  const { t } = useI18n();
  const { show } = useMessages();
  const save = useSaveClanIcon();
  const showFailure = useFailureMessage<ClanIconRefusal>(useClanIconRefusals());
  const [preview, setPreview] = useState(icon);
  return (
    <section className="info-card image-settings">
      <h2>{t("Icon")}</h2>
      <div className="image-preview">
        {preview ? <PreviewImage url={preview} side={iconSide} /> : t("No image selected")}
      </div>
      <ImageForm
        types={imageTypes}
        onPreview={setPreview}
        busy={save.isPending}
        onSave={(image) => {
          save.mutate(image, {
            onSuccess: () => {
              show("success", t("Your clan's icon was changed."));
            },
            onError: showFailure,
          });
        }}
      />
    </section>
  );
};
