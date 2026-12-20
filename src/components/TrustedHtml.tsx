import { useRouter } from "@tanstack/react-router";
import type { MouseEvent } from "react";
import { ownPage } from "#/domain/urls";

interface TrustedHtmlProps {
  /**
   * HTML that was made safe before: by the API, as for userpages, or because only staff can write it. Never
   * anything that a player typed.
   */
  html: string;
  className?: string;
  /** What language it's in, if it may differ from the page's. */
  lang?: string;
}

/**
 * The only place that inserts HTML, so that there's one place to check. Its links to our pages open like those of
 * `<Link>`, without loading the whole website again.
 */
export const TrustedHtml = ({ html, className, lang }: TrustedHtmlProps) => {
  const router = useRouter();
  const openOwnPage = (event: MouseEvent) => {
    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
    // Clicks with a modifier, or another button, open a new tab or window, as people expect.
    const plainClick =
      event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
    if (!link || event.defaultPrevented || !plainClick || link.hasAttribute("target")) return;
    if (link.hasAttribute("download")) return;
    const page = ownPage(link.getAttribute("href") ?? "");
    if (page === undefined) return;
    event.preventDefault();
    // A link such as "?lang=en" is relative to the page that shows it.
    const { pathname, search, hash } = new URL(page, window.location.href);
    void router.navigate({ href: pathname + search + hash });
  };
  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events -- the links in it are what people click or press
    <div className={className} lang={lang} onClick={openOwnPage} dangerouslySetInnerHTML={{ __html: html }} />
  );
};
