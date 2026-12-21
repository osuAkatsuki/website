import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useI18n } from "#/i18n/I18n";
import { Content } from "./Content";
import "#/styles/buttons.css";
import "#/styles/cards.css";
import "./MessagePage.css";

interface MessagePageProps {
  title: string;
  children?: string;
  /** What there is to click, or null for nothing. Without it, there's a link to the homepage. */
  action?: ReactNode;
}

/** A page that only says something, such as why there's nothing at its address. */
export const MessagePage = ({ title, children, action = <HomeLink /> }: MessagePageProps) => (
  <Content>
    <div className="message-page">
      <h1 className="page-title">{title}</h1>
      {children && <p className="page-tagline">{children}</p>}
      {action}
    </div>
  </Content>
);

const HomeLink = () => {
  const { t } = useI18n();
  return (
    <Link to="/" className="btn-secondary btn-small">
      {t("Home page")}
    </Link>
  );
};
