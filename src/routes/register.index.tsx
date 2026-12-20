import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/mini";
import { Register } from "#/pages/Register/Register";
import { SecondAccount } from "#/pages/Register/SecondAccount";
import { load } from "#/queries/load";
import { registrationQuery } from "#/queries/registration";
import { requireGuest } from "./-access";
import { pageTitle } from "./-pageTitle";
import { flagParam } from "./-searchParams";

export const Route = createFileRoute("/register/")({
  // Set if somebody wants to register although they seem to have an account.
  validateSearch: z.object({ stopsign: flagParam }),
  loaderDeps: ({ search }) => search,
  beforeLoad: requireGuest,
  loader: async ({ context: { queryClient }, deps }) => {
    const { has_account: hasAccount } = await load(queryClient, registrationQuery);
    return { isWarning: hasAccount && !deps.stopsign };
  },
  head: ({ match, loaderData }) => {
    const { t } = match.context.i18n;
    return { meta: [pageTitle(loaderData?.isWarning ? t("Elmo! Stop!") : t("Register"))] };
  },
  component: RegisterRoute,
});

function RegisterRoute() {
  const { isWarning } = Route.useLoaderData();
  const { stopsign } = Route.useSearch();
  return isWarning ? <SecondAccount /> : <Register again={stopsign !== undefined} />;
}
