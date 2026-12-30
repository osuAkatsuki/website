import { useState } from "react";
import type { ImageRefusal } from "#/api/personalisation";
import { ImageForm } from "#/components/ImageForm";
import { useFailureMessage, useMessages } from "#/components/Messages";
import { PreviewImage } from "#/components/PreviewImage";
import { SettingsLayout } from "#/components/SettingsLayout";
import { useImageRefusals } from "#/components/useImageRefusals";
import { useI18n } from "#/i18n/I18n";
import { useSaveAvatar } from "#/queries/personalisation";
import { usePlayer } from "#/queries/session";
import "#/styles/image-settings.css";

export const AvatarSettings = () => {
  const { t } = useI18n();
  const { show } = useMessages();
  const player = usePlayer();
  const save = useSaveAvatar();
  const showFailure = useFailureMessage<ImageRefusal>(useImageRefusals());
  const [preview, setPreview] = useState(player.avatar_urls.large);
  return (
    <SettingsLayout title={t("Avatar")} player={player}>
      <section className="info-card image-settings">
        <div className="image-preview">
          <PreviewImage url={preview} side={256} />
        </div>
        <ImageForm
          onPreview={setPreview}
          busy={save.isPending}
          onSave={(image) => {
            save.mutate(image, {
              onSuccess: () => {
                show("success", t("Your avatar was successfully changed."));
              },
              onError: showFailure,
            });
          }}
        />
      </section>
    </SettingsLayout>
  );
};
