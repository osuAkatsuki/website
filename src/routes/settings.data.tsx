import { createFileRoute } from "@tanstack/react-router";
import { DataSettings } from "#/pages/Settings/DataSettings";
import { requireLogin } from "./-access";
import { pageTitle } from "./-pageTitle";

export const Route = createFileRoute("/settings/data")({
  beforeLoad: requireLogin,
  head: ({ match }) => ({ meta: [pageTitle(match.context.i18n.t("Your data"))] }),
  component: DataSettings,
});
