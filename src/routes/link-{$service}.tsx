import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { linkUrl, services } from "#/api/connections";
import { requireLogin } from "./-access";

/** These addresses used to link accounts on other websites, which the API does now. */
export const Route = createFileRoute("/link-{$service}")({
  beforeLoad: async (visit) => {
    const service = services.find((known) => known === visit.params.service);
    if (!service) throw notFound();
    await requireLogin(visit);
    throw redirect({ href: linkUrl(service), reloadDocument: true });
  },
});
