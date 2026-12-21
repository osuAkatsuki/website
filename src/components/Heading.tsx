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
  "login" | "matches" | "not-found" | "register" | "second-account" | "settings" | "welcome";

export interface HeadingProps {
  title: string;
  /** One of our photos. */
  picture: HeadingPicture;
  right?: boolean;
}

/** The title of a page, on top of a picture. */
const photo = (name: string) => {
  const file = files[`./headings/${name}.avif`];
  if (file === undefined) throw new Error(`There's no photo ./headings/${name}.avif.`);
  return file;
};

export const Heading = ({ title, picture, right = false }: HeadingProps) => {
  const wide = photo(picture);
  const small = photo(`${picture}-small`);
  // It's the biggest thing on the page, and browsers would only find it after the styles. The sizes make them choose the
  // same one as Heading.css, no matter how sharp the screen is.
  preload(wide, {
    as: "image",
    fetchPriority: "high",
    imageSrcSet: `${small} 900w, ${wide} 1920w`,
    imageSizes: "(max-width: 768px) 1px, 9999px",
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
