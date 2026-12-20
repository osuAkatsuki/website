import { createFileRoute } from "@tanstack/react-router";
import { LogOutPage } from "#/pages/Frame/LogOutPage";
import { pageTitle } from "./-pageTitle";

export const Route = createFileRoute("/logout")({
  head: ({ match }) => ({ meta: [pageTitle(match.context.i18n.t("Log out"))] }),
  component: LogOutPage,
});
