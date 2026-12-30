import { type ReactNode, useId, useState } from "react";
import { Form } from "#/components/Form";
import { useMessages } from "#/components/Messages";
import { canUpload, imageTypes } from "#/domain/images";
import { useI18n } from "#/i18n/I18n";
import { useImageRefusals } from "./useImageRefusals";
import "#/styles/buttons.css";
import "./ImageForm.css";

interface ImageFormProps {
  /** Gets the address of an image as soon as somebody has chosen it. It only works until it was loaded once. */
  onPreview: (url: string) => void;
  onSave: (image: File) => void;
  busy: boolean;
}

/** Chooses an image on the player's device, and sends it. */
export const ImageForm = ({ onPreview, onSave, busy }: ImageFormProps) => {
  const [image, setImage] = useState<File>();
  return (
    <Form
      fields={[]}
      busy={busy}
      onSubmit={() => {
        if (image) onSave(image);
      }}
    >
      <ImageInput
        required
        onChoose={(chosen) => {
          setImage(chosen);
          if (chosen) onPreview(URL.createObjectURL(chosen));
        }}
      >
        <SaveButton />
      </ImageInput>
    </Form>
  );
};

interface ImageInputProps {
  /** Gets the image, or nothing if the file can't be one */
  onChoose: (image: File | undefined) => void;
  /** Whether the browser refuses to submit the form without one */
  required?: boolean;
  /** More buttons */
  children?: ReactNode;
}

/** The button that opens an image on the player's device. */
export const ImageInput = ({ onChoose, required = false, children }: ImageInputProps) => {
  const { t } = useI18n();
  const { show } = useMessages();
  const { not_an_image: notAnImage } = useImageRefusals();
  const id = useId();
  return (
    <>
      {/* It has no look of its own, but the keyboard gets to it. */}
      <input
        type="file"
        id={id}
        className="sr-only"
        accept={imageTypes.join(",")}
        required={required}
        onChange={({ target }) => {
          const chosen = target.files?.[0];
          if (!chosen) return;
          if (canUpload(chosen)) {
            onChoose(chosen);
          } else {
            target.value = "";
            onChoose(undefined);
            show("error", notAnImage);
          }
        }}
      />
      <div className="image-buttons">
        <label htmlFor={id} className="btn-secondary btn-small">
          <i className="fa-solid fa-file" aria-hidden="true" />
          {t("Open File")}
        </label>
        {children}
      </div>
    </>
  );
};

/** While it's disabled, it keeps the focus. The form has to ignore it then. */
export const SaveButton = ({ disabled = false }: { disabled?: boolean }) => {
  const { t } = useI18n();
  return (
    <button type="submit" className="btn-primary btn-small" aria-disabled={disabled}>
      <i className="fa-solid fa-floppy-disk" aria-hidden="true" />
      {t("Save")}
    </button>
  );
};
