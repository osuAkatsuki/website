import { createFileRoute } from "@tanstack/react-router";
import { UsernameSettings } from "#/pages/Settings/UsernameSettings";
import { requireLogin } from "./-access";
import { pageTitle } from "./-pageTitle";

export const Route = createFileRoute("/settings/username")({
  beforeLoad: requireLogin,
  head: ({ match }) => ({ meta: [pageTitle(match.context.i18n.t("Change Username"))] }),
  component: UsernameSettings,
});
