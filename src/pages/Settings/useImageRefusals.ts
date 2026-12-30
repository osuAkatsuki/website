import type { ImageRefusal } from "#/api/personalisation";
import type { ImageType } from "#/domain/images";
import { useI18n } from "#/i18n/I18n";

/** Returns what's wrong with an image, by the reasons of the API. It has to be one of the types. */
export const useImageRefusals = (types: readonly ImageType[]): Readonly<Record<ImageRefusal, string>> => {
  const { t } = useI18n();
  return {
    image_too_big: t("The image must be at most 4096 pixels on each side and 12 megapixels total."),
    not_an_image: types.includes("image/webp")
      ? t("The image must be a PNG, JPEG, GIF or WebP file of at most 10 MB.")
      : t("The image must be a PNG, JPEG or GIF file of at most 10 MB."),
    busy: t("Something went wrong. Please try again later."),
  };
};
