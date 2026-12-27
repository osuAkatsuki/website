import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod/mini";
import { Welcome } from "#/pages/Register/Welcome";
import { load } from "#/queries/load";
import { homepageQuery } from "#/queries/homepage";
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
    if (verification.allowed) await load(queryClient, homepageQuery);
    return { allowed: verification.allowed, username: verification.username };
  },
  head: ({ match, loaderData }) => {
    const { t } = match.context.i18n;
    if (!loaderData) return {};
    const title = loaderData.allowed
      ? t("Welcome to Akatsuki, {{ player }}!", { player: loaderData.username })
      : t("Welcome back!");
    return { meta: [pageTitle(title)] };
  },
  component: WelcomeRoute,
});

function WelcomeRoute() {
  return <Welcome {...Route.useLoaderData()} />;
}
