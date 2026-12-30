interface PreviewImageProps {
  url: string;
  /** How wide and high it will be, if that's always the same. */
  side?: number;
}

/** Shows an image that was saved before, or one that somebody has just chosen. */
export const PreviewImage = ({ url, side }: PreviewImageProps) => (
  <img
    src={url}
    alt=""
    width={side}
    height={side}
    style={{ maxWidth: "100%", objectFit: "contain" }}
    onLoad={() => {
      // Frees the memory of a chosen file. It does nothing for other addresses.
      URL.revokeObjectURL(url);
    }}
  />
);
