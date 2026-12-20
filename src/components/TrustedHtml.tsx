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

/** The only place that inserts HTML, so that there's one place to check. */
export const TrustedHtml = ({ html, className, lang }: TrustedHtmlProps) => (
  <div className={className} lang={lang} dangerouslySetInnerHTML={{ __html: html }} />
);
