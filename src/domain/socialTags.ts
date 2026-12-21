import { websiteUrl } from "./urls";

/** What previews of pages without a picture of their own show. */
export const logoUrl = `${websiteUrl}/static/images/logos/logo.png`;

interface Preview {
  /** Without our name. */
  title: string;
  description: string;
  image: string;
  /** The address of the page on our website, such as "/b/75", or "/b/75?lang=de" for a page in German. */
  path: string;
}

/** Returns the meta tags for what Discord and others show when somebody posts a link to a page. */
export const socialTags = ({ title: subject, description, image, path }: Preview) => {
  const title = `${subject} | Akatsuki`;
  const url = websiteUrl + path;
  return [
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: "Akatsuki" },
    { property: "og:url", content: url },
    { property: "og:image", content: image },
    { property: "og:description", content: description },
    { name: "theme-color", content: "#AC88D8" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:image", content: image },
    { name: "twitter:url", content: url },
  ];
};
