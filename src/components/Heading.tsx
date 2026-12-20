import type { CSSProperties } from "react";
import { preload } from "react-dom";
import "./Heading.css";

/** Photos in ./headings. The small ones are for phones. */
const files = import.meta.glob<string>("./headings/*.avif", {
  eager: true,
  import: "default",
  query: "?url",
});

type HeadingPicture =
  | "friends"
  | "leaderboard"
  | "login"
  | "matches"
  | "not-found"
  | "premium"
  | "register"
  | "second-account"
  | "settings"
  | "team"
  | "welcome";

export interface HeadingProps {
  title: string;
  /** One of our photos, or the address of another one. */
  picture: HeadingPicture | `https://${string}`;
  right?: boolean;
}

/** The title of a page, on top of a picture. */
export const Heading = ({ title, picture, right = false }: HeadingProps) => {
  const wide = files[`./headings/${picture}.avif`] ?? encodeURI(picture);
  const small = files[`./headings/${picture}-small.avif`] ?? wide;
  // It's the biggest thing on the page, and browsers would only find it after the styles. The sizes make them choose the
  // same one as Heading.css, no matter how sharp the screen is.
  preload(wide, {
    as: "image",
    fetchPriority: "high",
    ...(small !== wide && {
      imageSrcSet: `${small} 900w, ${wide} 1920w`,
      imageSizes: "(max-width: 768px) 1px, 9999px",
    }),
  });
  return (
    <div
      className={`huge heading${right ? " right" : ""}`}
      style={{ "--picture": `url("${wide}")`, "--small-picture": `url("${small}")` } as CSSProperties}
    >
      <div className="ui container">
        <h1>{title}</h1>
      </div>
    </div>
  );
};
