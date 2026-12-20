import { Link, type LinkProps } from "@tanstack/react-router";
import { useI18n } from "#/i18n/I18n";

interface PaginationProps {
  page: number;
  hasNext: boolean;
  /** Returns where a page of the table is. */
  linkTo: (page: number) => LinkProps;
}

/** The arrows to the previous and the next page of a table. */
export const Pagination = ({ page, hasNext, linkTo }: PaginationProps) => {
  const { t } = useI18n();
  return (
    <div className="simplepag">
      <div className="ui left floated pagination menu">
        <Arrow name={t("Previous page")} icon="left" link={linkTo(page - 1)} available={page > 1} />
      </div>
      <div className="ui right floated pagination menu">
        <Arrow name={t("Next page")} icon="right" link={linkTo(page + 1)} available={hasNext} />
      </div>
    </div>
  );
};

interface ArrowProps {
  name: string;
  icon: "left" | "right";
  link: LinkProps;
  available: boolean;
}

const Arrow = ({ name, icon, link, available }: ArrowProps) => (
  <Link
    {...link}
    disabled={!available}
    activeProps={{}}
    className={`icon item${available ? "" : " disabled"}`}
    aria-label={name}
  >
    <i className={`${icon} chevron icon`} />
  </Link>
);
