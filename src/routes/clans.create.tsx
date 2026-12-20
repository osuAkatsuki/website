import { createFileRoute } from "@tanstack/react-router";
import { CreateClan } from "#/pages/CreateClan/CreateClan";
import { requireLogin } from "./-access";
import { pageTitle } from "./-pageTitle";

export const Route = createFileRoute("/clans/create")({
  beforeLoad: requireLogin,
  head: ({ match }) => ({ meta: [pageTitle(match.context.i18n.t("Create Clan"))] }),
  component: CreateClan,
});
