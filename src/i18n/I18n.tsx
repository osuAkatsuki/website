import { Link, useLocation } from "@tanstack/react-router";
import { createContext, Fragment, type ReactNode, use } from "react";
import type { LanguageCode } from "#/domain/languages";
import { ownPage } from "#/domain/urls";
import { parseRichText, type RichNode } from "./richText";
import { translate, type Texts, type Values } from "./translate";

export interface I18n {
  language: LanguageCode;
  texts: Texts;
  /** Translates a text, and fills in its values. Write the text out, so that the checks find it. */
  t: (english: string, values?: Values) => string;
}

export const createI18n = (language: LanguageCode, texts: Texts): I18n => ({
  language,
  texts,
  t: (english, values) => translate(texts, english, values),
});

const I18nContext = createContext<I18n | undefined>(undefined);

export const I18nProvider = I18nContext.Provider;

export const useI18n = (): I18n => {
  const value = use(I18nContext);
  if (!value) throw new Error("This has to be inside of an I18nProvider.");
  return value;
};

type RichValues = Readonly<Record<string, ReactNode>>;

interface RichTextProps {
  /** A text with tags, such as "Read our <a href='/doc/tos'>rules</a>". */
  text: string;
  values?: RichValues;
  /** What a <button> in the text does. */
  onClick?: () => void;
}

/** Shows a translated text that has tags, or values that are more than text. */
export const RichText = ({ text, values = {}, onClick }: RichTextProps) => {
  const { texts } = useI18n();
  return renderNodes(parseRichText(texts[text] ?? text), values, onClick);
};

const renderNodes = (nodes: readonly RichNode[], values: RichValues, onClick?: () => void): ReactNode =>
  nodes.map((node, index) => <Fragment key={index}>{renderNode(node, values, onClick)}</Fragment>);

const renderNode = (node: RichNode, values: RichValues, onClick?: () => void): ReactNode => {
  switch (node.kind) {
    case "text":
      return node.text;
    case "value":
      return values[node.name];
    case "element": {
      if (node.tag === "br") return <br />;
      const children = renderNodes(node.children, values, onClick);
      if (node.tag === "a") return <TextLink address={node.href ?? ""}>{children}</TextLink>;
      if (node.tag === "button") {
        return (
          <button type="button" className="plain clickable" onClick={onClick}>
            {children}
          </button>
        );
      }
      return <node.tag>{children}</node.tag>;
    }
  }
};

const TextLink = ({ address, children }: { address: string; children: ReactNode }) => {
  const from = useLocation({ select: ({ href }) => href });
  const page = ownPage(address, from);
  if (page === undefined) return <a href={address}>{children}</a>;
  const to: string = page.pathname;
  return (
    <Link
      to={to}
      search={Object.fromEntries(page.searchParams)}
      {...(page.hash && { hash: page.hash.slice(1) })}
    >
      {children}
    </Link>
  );
};
