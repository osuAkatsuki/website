import { createFileRoute } from "@tanstack/react-router";
import { IrcToken } from "#/pages/Irc/IrcToken";
import { requireLogin } from "./-access";
import { pageTitle } from "./-pageTitle";

export const Route = createFileRoute("/irc")({
  beforeLoad: requireLogin,
  head: ({ match }) => ({ meta: [pageTitle(match.context.i18n.t("IRC token"))] }),
  component: IrcToken,
});
