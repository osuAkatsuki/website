import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { type I18n, useI18n } from "#/i18n/I18n";
import { SettingsLayout } from "#/pages/Settings/SettingsLayout";
import { requireLogin } from "./-access";
import { pageTitle } from "./-pageTitle";

declare module "@tanstack/react-router" {
  interface StaticDataRouteOption {
    /** What a page below /settings is called, in its heading and in the browser's tab. */
    settingsTitle?: (t: I18n["t"]) => string;
  }
}

/** What the pages below /settings have in common: only players see them, and they have a title and the menu. */
export const Route = createFileRoute("/settings")({
  beforeLoad: requireLogin,
  head: ({ match, matches }) => {
    const title = matches.at(-1)?.staticData.settingsTitle;
    return title ? { meta: [pageTitle(title(match.context.i18n.t))] } : {};
  },
  component: SettingsRoute,
});

function SettingsRoute() {
  const { t } = useI18n();
  const title = useRouterState({
    // An error is shown instead of the layout, as it has a heading of its own.
    select: ({ matches }) => {
      const page = matches.at(-1);
      return page?.status === "error" ? undefined : page?.staticData.settingsTitle;
    },
  });
  if (!title) return <Outlet />;
  return (
    <SettingsLayout title={title(t)}>
      <Outlet />
    </SettingsLayout>
  );
}
