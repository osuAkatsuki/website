import { createFileRoute, redirect } from "@tanstack/react-router";

/** Old links go here. */
export const Route = createFileRoute("/about")({
  beforeLoad: () => {
    throw redirect({ to: "/team", statusCode: 301 });
  },
});
