import { Link, type LinkProps } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { formatNumber } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import "./Pagination.css";

interface PaginationProps {
  page: number;
  hasNext: boolean;
  /** Returns where a page of the table is. */
  linkTo: (page: number) => LinkProps;
}

/** The links to the previous and the next page of a table, with the number of the page between them. */
export const Pagination = ({ page, hasNext, linkTo }: PaginationProps) => {
  const { t } = useI18n();
  return (
    <div className="pagination-bar">
      <Arrow link={linkTo(page - 1)} available={page > 1}>
        <i className="fa-solid fa-arrow-left" aria-hidden="true" /> {t("Previous page")}
      </Arrow>
      <span className="pagination-page">{t("Page {{ page }}", { page: formatNumber(page) })}</span>
      <Arrow link={linkTo(page + 1)} available={hasNext}>
        {t("Next page")} <i className="fa-solid fa-arrow-right" aria-hidden="true" />
      </Arrow>
    </div>
  );
};

interface ArrowProps {
  link: LinkProps;
  available: boolean;
  children: ReactNode;
}

const Arrow = ({ link, available, children }: ArrowProps) => (
  <Link
    {...link}
    disabled={!available}
    // The first page's address is a part of the others', so the router would mark it as current.
    activeOptions={{ exact: true }}
    activeProps={{}}
    className={`pagination-arrow${available ? "" : " disabled"}`}
  >
    {children}
  </Link>
);
