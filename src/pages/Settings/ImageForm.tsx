import { useId, useState } from "react";
import { Form } from "#/components/Form";
import { useMessages } from "#/components/Messages";
import { canUpload, type ImageType } from "#/domain/images";
import { useI18n } from "#/i18n/I18n";
import { useImageRefusals } from "./useImageRefusals";
import "./ImageForm.css";

interface ImageFormProps {
  types: readonly ImageType[];
  /** Gets the address of an image as soon as somebody has chosen it. It only works until it was loaded once. */
  onPreview: (url: string) => void;
  onSave: (image: File) => void;
  busy: boolean;
}

/** Chooses an image on the player's device, and sends it. */
export const ImageForm = ({ types, onPreview, onSave, busy }: ImageFormProps) => {
  const { t } = useI18n();
  const { show } = useMessages();
  const { not_an_image: notAnImage } = useImageRefusals();
  const id = useId();
  const [image, setImage] = useState<File>();
  return (
    <div className="little top margin">
      <Form
        fields={[]}
        busy={busy}
        onSubmit={() => {
          if (image) onSave(image);
        }}
      >
        {/* It has no look of its own, but the keyboard gets to it. */}
        <input
          type="file"
          id={id}
          className="sr-only"
          accept={types.join(",")}
          required
          onChange={({ target }) => {
            const chosen = target.files?.[0];
            if (!chosen) return;
            if (canUpload(chosen)) {
              setImage(chosen);
              onPreview(URL.createObjectURL(chosen));
            } else {
              target.value = "";
              setImage(undefined);
              show("error", notAnImage);
            }
          }}
        />
        <div className="ui buttons">
          <label htmlFor={id} className="ui green labeled icon button">
            <i className="file icon" />
            {t("Open File")}
          </label>
          <button type="submit" className="ui right labeled blue icon button">
            <i className="save icon" />
            {t("Save")}
          </button>
        </div>
      </Form>
    </div>
  );
};
