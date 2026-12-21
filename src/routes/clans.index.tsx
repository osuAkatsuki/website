import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod/mini";
import { modeParam, oneOfParam, pageParam, variantParam } from "./-searchParams";

const searchSchema = z.object({
  mode: modeParam,
  rx: variantParam,
  sort: oneOfParam(["1s", "pp"]),
  p: pageParam,
});

/** The old address of the leaderboards of clans, which are next to those of players now. */
export const Route = createFileRoute("/clans/")({
  validateSearch: searchSchema,
  beforeLoad: ({ search: { mode, rx, sort, p } }) => {
    throw redirect({ to: "/leaderboard", search: { of: "clans", mode, rx, sort, p }, statusCode: 301 });
  },
});
