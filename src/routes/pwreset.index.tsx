import { createFileRoute } from "@tanstack/react-router";
import { RequestRecovery } from "#/pages/PasswordRecovery/RequestRecovery";
import { requireGuest } from "./-access";
import { pageTitle } from "./-pageTitle";

export const Route = createFileRoute("/pwreset/")({
  beforeLoad: requireGuest,
  head: ({ match }) => ({ meta: [pageTitle(match.context.i18n.t("Reset password"))] }),
  component: RequestRecovery,
});
