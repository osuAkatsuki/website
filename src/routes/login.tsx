import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/mini";
import { Login } from "#/pages/Login/Login";
import { requireGuest } from "./-access";
import { pageTitle } from "./-pageTitle";
import { redirectParam } from "./-searchParams";

export const Route = createFileRoute("/login")({
  validateSearch: z.object({ redir: redirectParam }),
  beforeLoad: requireGuest,
  head: ({ match }) => ({ meta: [pageTitle(match.context.i18n.t("Log in"))] }),
  component: LoginRoute,
});

function LoginRoute() {
  return <Login redirectTo={Route.useSearch().redir} />;
}
