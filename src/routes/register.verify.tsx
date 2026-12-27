import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/mini";
import { Verify } from "#/pages/Register/Verify";
import { load } from "#/queries/load";
import { verificationQuery } from "#/queries/registration";
import { requireGuest } from "./-access";
import { pageTitle } from "./-pageTitle";
import { idParam } from "./-searchParams";

export const Route = createFileRoute("/register/verify")({
  validateSearch: z.object({ u: idParam }),
  loaderDeps: ({ search }) => search,
  beforeLoad: requireGuest,
  loader: async ({ context: { queryClient }, deps: { u } }) => {
    if (u !== undefined) await load(queryClient, verificationQuery(u));
  },
  head: ({ match }) => ({ meta: [pageTitle(match.context.i18n.t("One step left"))] }),
  component: VerifyRoute,
});

function VerifyRoute() {
  return <Verify userId={Route.useSearch().u} />;
}
