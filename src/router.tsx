import { createRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";
import { ErrorPage } from "#/components/ErrorPage";
import { currentLanguage } from "#/i18n/currentLanguage";
import { createI18n } from "#/i18n/I18n";
import { loadTexts } from "#/i18n/loadTexts";
import { isSamePage } from "#/domain/pages";
import { createQueryClient } from "#/queries/queryClient";
import { createNonce } from "./routes/-contentSecurity";
import { routeTree } from "./routeTree.gen";

/** Without this, the router would also have transitions within pages. */
const canLimitTransitions =
  typeof CSS !== "undefined" && CSS.supports("selector(:active-view-transition-type(a))");

/** Runs once for each request on the server, and once in the browser. */
export const getRouter = async () => {
  const language = currentLanguage();
  const queryClient = createQueryClient(() => void router.invalidate());
  const nonce = createNonce();
  const router = createRouter({
    routeTree,
    context: { queryClient, i18n: createI18n(language, await loadTexts(language)), nonce },
    ...(nonce && { ssr: { nonce } }),
    defaultPreload: "intent",
    // What changes within a page is shown there, with `useShownWhileLoading`.
    defaultViewTransition: canLimitTransitions && {
      types: ({ fromLocation, toLocation }) =>
        isSamePage(fromLocation?.pathname ?? "", toLocation.pathname) ? false : [],
    },
    // TanStack Query decides if what was loaded is still fresh.
    defaultPreloadStaleTime: 0,
    scrollRestoration: true,
    defaultErrorComponent: ErrorPage,
  });
  setupRouterSsrQueryIntegration({ router, queryClient });
  return router;
};

declare module "@tanstack/react-router" {
  interface Register {
    router: Awaited<ReturnType<typeof getRouter>>;
  }
}
