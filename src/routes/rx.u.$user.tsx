import { createFileRoute, redirect } from "@tanstack/react-router";

/** An old address of profiles. */
export const Route = createFileRoute("/rx/u/$user")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/u/$user", params, search: { rx: 1 }, statusCode: 301 });
  },
});
