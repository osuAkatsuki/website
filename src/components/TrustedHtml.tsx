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

/** The only place that inserts HTML, so that there's one place to check. Its links to our pages work like `<Link>`. */
export const TrustedHtml = ({ html, className, lang }: TrustedHtmlProps) => {
  const openOwnPage = useOwnPageClicks();
  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events -- the links in it are what people click or press
    <div className={className} lang={lang} onClick={openOwnPage} dangerouslySetInnerHTML={{ __html: html }} />
  );
};

/**
 * Returns a click handler for HTML that React doesn't make, such as documents and userpages. Their links to our pages
 * then show the page as `<Link>` does, without loading the whole website again. Other clicks are left to the browser.
 */
const useOwnPageClicks = () => {
  const router = useRouter();
  return (event: MouseEvent) => {
    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (!link || event.defaultPrevented || !isPlainClick(event)) return;
    if (link.hasAttribute("target") || link.hasAttribute("download")) return;
    const { pathname, search, hash } = window.location;
    const page = ownPage(link.getAttribute("href") ?? "", pathname + search + hash);
    if (page === undefined) return;
    event.preventDefault();
    void router.navigate({ href: page.pathname + page.search + page.hash });
  };
};

/** Clicks with a modifier, or with another button, open a new tab or window, as people expect. */
const isPlainClick = (event: MouseEvent) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
