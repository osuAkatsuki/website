import { Link } from "@tanstack/react-router";
import { useI18n } from "#/i18n/I18n";

export const PremiumLink = () => {
  const { t } = useI18n();
  const support = t("Support us!");
  return (
    <Link className="item" to="/premium">
      <span data-tooltip={`${support} (♥ω♥ ) ~♪`} data-position="bottom right">
        <i className="red heart icon m-less" role="img" aria-label={support} />
      </span>
    </Link>
  );
};
