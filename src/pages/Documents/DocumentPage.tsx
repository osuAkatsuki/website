import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Content } from "#/components/Content";
import { TrustedHtml } from "#/components/TrustedHtml";
import { defaultLanguage, type LanguageCode } from "#/domain/languages";
import { RichText, useI18n } from "#/i18n/I18n";
import type { DocumentLink } from "./DocumentList";
import "#/styles/hero.css";
import "#/styles/cards.css";
import "./DocumentPage.css";

interface DocumentPageProps {
  document: { title: string; language: LanguageCode; outdated: boolean; html: string };
  documents: readonly DocumentLink[];
}

export const DocumentPage = ({ document, documents }: DocumentPageProps) => {
  const { title, language, outdated, html } = document;
  return (
    <DocumentFrame title={title} language={language} documents={documents}>
      <div>
        {outdated && (
          <div className="info-card docs-notice">
            <RichText text="It seems like the original version of this file has been updated, so this file is out of date and may contain inaccurate information. If you want to make sure to be up-to-date, please refer to the <a href='?lang=en'>English version</a>." />
          </div>
        )}
        <TrustedHtml className="info-card docs-text" lang={language} html={html} />
        {!outdated && language !== defaultLanguage && (
          <p className="docs-translated">
            <RichText text="This is a translation. If something differs, the <a href='?lang=en'>English version</a> counts." />
          </p>
        )}
      </div>
    </DocumentFrame>
  );
};

export const DocumentNotFound = ({ documents }: { documents: readonly DocumentLink[] }) => {
  const { t } = useI18n();
  return <DocumentFrame title={t("Documentation file not found!")} documents={documents} />;
};

interface DocumentFrameProps {
  title: string;
  /** The language of the title, if it isn't the one of the website. */
  language?: LanguageCode;
  documents: readonly DocumentLink[];
  children?: ReactNode;
}

/** What's around a document: its title, and the list of all documents. */
const DocumentFrame = ({ title, language, documents, children }: DocumentFrameProps) => {
  const { t } = useI18n();
  return (
    <Content>
      <div className="hero-section docs-hero">
        <div className="hero-content">
          <h1 className="page-title" lang={language}>
            {title}
          </h1>
        </div>
      </div>
      <div className="homepage-main docs-main">
        <nav className="docs-nav" aria-label={t("Documentation")}>
          <Link to="/doc" activeOptions={{ exact: true }}>
            <i className="fa-solid fa-arrow-left" /> {t("View all docs")}
          </Link>
          {documents.map((document) => (
            <Link key={document.slug} to="/doc/$slug" params={{ slug: document.slug }}>
              {document.title}
            </Link>
          ))}
        </nav>
        {children}
      </div>
    </Content>
  );
};
