import { createFileRoute } from "@tanstack/react-router";
import { serverSettings } from "#/api/environment";

/** Says that the website runs and has its settings. The Dockerfile asks it. */
export const Route = createFileRoute("/_health")({
  server: {
    handlers: {
      GET: () => {
        serverSettings();
        return new Response("ok");
      },
    },
  },
});
