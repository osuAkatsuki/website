import { Link } from "@tanstack/react-router";
import { useI18n } from "#/i18n/I18n";
import { Content } from "./Content";
import "#/styles/buttons.css";
import "#/styles/cards.css";
import "./MessagePage.css";

interface MessagePageProps {
  title: string;
  children: string;
}

/** A page that only says something, such as why there's nothing at its address, and leads home. */
export const MessagePage = ({ title, children }: MessagePageProps) => {
  const { t } = useI18n();
  return (
    <Content>
      <div className="message-page">
        <h1 className="page-title">{title}</h1>
        <p className="page-tagline">{children}</p>
        <Link to="/" className="btn-secondary btn-small">
          {t("Home page")}
        </Link>
      </div>
    </Content>
  );
};
