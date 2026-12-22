import { Link } from "@tanstack/react-router";
import { useI18n } from "#/i18n/I18n";
import "./PremiumLink.css";

export const PremiumLink = () => {
  const { t } = useI18n();
  const support = t("Support us!");
  return (
    <Link className="item premium-link" to="/premium">
      <span data-tooltip={`${support} (♥ω♥ ) ~♪`} data-position="bottom right">
        <i className="fa-solid fa-heart" role="img" aria-label={support} />
      </span>
    </Link>
  );
};
