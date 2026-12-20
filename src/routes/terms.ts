import { createFileRoute, redirect } from "@tanstack/react-router";

/** The rules are one of the documents. */
export const Route = createFileRoute("/terms")({
  beforeLoad: () => {
    throw redirect({ to: "/doc/$slug", params: { slug: "tos" }, statusCode: 301 });
  },
});
