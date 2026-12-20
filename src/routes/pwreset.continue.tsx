import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/mini";
import { NotFoundPage } from "#/components/NotFoundPage";
import { FinishRecovery } from "#/pages/PasswordRecovery/FinishRecovery";
import { loadOrNotFound } from "#/queries/load";
import { recoveryQuery } from "#/queries/passwordRecovery";
import { pageTitle } from "./-pageTitle";
import { textParam } from "./-searchParams";

/** The links in emails lead here. */
export const Route = createFileRoute("/pwreset/continue")({
  validateSearch: z.object({ k: textParam }),
  loaderDeps: ({ search }) => search,
  loader: async ({ context: { queryClient }, deps: { k = "" } }) => {
    await loadOrNotFound(queryClient, recoveryQuery(k));
  },
  head: ({ match }) => ({ meta: [pageTitle(match.context.i18n.t("Reset password"))] }),
  component: FinishRecoveryRoute,
  notFoundComponent: () => <NotFoundPage what="recovery" />,
});

function FinishRecoveryRoute() {
  const { k = "" } = Route.useSearch();
  return <FinishRecovery recoveryKey={k} />;
}
