import type { BackgroundUrls } from "#/api/backgroundUrls";

interface BackgroundPictureProps {
  urls: BackgroundUrls;
  className: string;
}

/** The background of a profile or a clan, which is as wide as the page. Browsers load the size that fits the screen. */
export const BackgroundPicture = ({ urls: { small, large }, className }: BackgroundPictureProps) => (
  <img
    src={small}
    srcSet={`${small} 1200w, ${large} 2400w`}
    sizes="(min-width: 1228px) 1180px, 100vw"
    alt=""
    className={className}
    // It's the biggest thing on the page.
    fetchPriority="high"
  />
);
