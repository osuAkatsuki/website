import { createFileRoute } from "@tanstack/react-router";
import { Patcher } from "#/pages/Patcher/Patcher";
import { useWebsite } from "#/queries/website";
import { pageTitle } from "./-pageTitle";

export const Route = createFileRoute("/patcher")({
  head: ({ match }) => ({
    meta: [pageTitle(match.context.i18n.t("Akatsuki Patcher"))],
  }),
  component: PatcherRoute,
});

function PatcherRoute() {
  return <Patcher available={useWebsite().patcher_available} />;
}
