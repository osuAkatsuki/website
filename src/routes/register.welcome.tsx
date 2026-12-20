import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod/mini";
import { Welcome } from "#/pages/Register/Welcome";
import { load } from "#/queries/load";
import { verificationQuery } from "#/queries/registration";
import { requireGuest } from "./-access";
import { pageTitle } from "./-pageTitle";
import { idParam } from "./-searchParams";

export const Route = createFileRoute("/register/welcome")({
  validateSearch: z.object({ u: idParam }),
  loaderDeps: ({ search }) => search,
  beforeLoad: requireGuest,
  loader: async ({ context: { queryClient }, deps: { u } }) => {
    const verification = u === undefined ? null : await load(queryClient, verificationQuery(u));
    if (!verification) throw redirect({ to: "/" });
    if (!verification.verified) throw redirect({ to: "/register/verify", search: { u } });
    return { allowed: verification.allowed };
  },
  head: ({ match, loaderData }) => {
    const { t } = match.context.i18n;
    if (!loaderData) return {};
    return { meta: [pageTitle(loaderData.allowed ? t("Welcome!") : t("Welcome back!"))] };
  },
  component: WelcomeRoute,
});

function WelcomeRoute() {
  return <Welcome allowed={Route.useLoaderData().allowed} />;
}
