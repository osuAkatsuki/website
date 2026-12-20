import { Link } from "@tanstack/react-router";
import type { NavigationLink } from "./useNavigation";

interface NavigationLinksProps {
  links: readonly NavigationLink[];
  /** Of each link. */
  className: string;
}

export const NavigationLinks = ({ links, className }: NavigationLinksProps) =>
  links.map(({ name, ...link }) =>
    "href" in link ? (
      <a key={name} className={className} href={link.href}>
        {name}
      </a>
    ) : (
      <Link key={name} className={className} {...link}>
        {name}
      </Link>
    ),
  );
