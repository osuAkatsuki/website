import { createFileRoute, redirect } from "@tanstack/react-router";

/** Supporters used to link their Discord account here. */
export const Route = createFileRoute("/settings/discord")({
  beforeLoad: () => {
    throw redirect({ to: "/settings/connections" });
  },
});
