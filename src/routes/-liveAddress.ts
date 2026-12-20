import { useMatch, useRouterState } from "@tanstack/react-router";
import { useMemo } from "react";
import type { z } from "zod/mini";
import { isSamePage } from "#/domain/pages";

/**
 * Returns the address of the page that's shown, with what was just chosen on it. The router itself only shows a change
 * once everything is loaded, but whatever was clicked has to react right away.
 */
export const useLiveAddress = <T>(searchSchema: z.ZodMiniType<T>): { pathname: string; search: T } => {
  const page = useMatch({ strict: false });
  const latest = useRouterState({ select: ({ location }) => location });
  // On the way to another page, this one stays as it is.
  const { pathname, search } = isSamePage(page.pathname, latest.pathname) ? latest : page;
  return useMemo(() => ({ pathname, search: searchSchema.parse(search) }), [pathname, search, searchSchema]);
};
