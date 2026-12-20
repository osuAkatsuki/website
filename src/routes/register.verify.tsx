import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/mini";
import { Verify } from "#/pages/Register/Verify";
import { requireGuest } from "./-access";
import { pageTitle } from "./-pageTitle";
import { idParam } from "./-searchParams";

export const Route = createFileRoute("/register/verify")({
  validateSearch: z.object({ u: idParam }),
  beforeLoad: requireGuest,
  head: ({ match }) => ({ meta: [pageTitle(match.context.i18n.t("Welcome to Akatsuki!"))] }),
  component: VerifyRoute,
});

function VerifyRoute() {
  return <Verify userId={Route.useSearch().u} />;
}
