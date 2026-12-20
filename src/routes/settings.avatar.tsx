import { createFileRoute } from "@tanstack/react-router";
import { AvatarSettings } from "#/pages/Settings/AvatarSettings";
import { requireLogin } from "./-access";
import { pageTitle } from "./-pageTitle";

export const Route = createFileRoute("/settings/avatar")({
  beforeLoad: requireLogin,
  head: ({ match }) => ({ meta: [pageTitle(match.context.i18n.t("Avatar"))] }),
  component: AvatarSettings,
});
