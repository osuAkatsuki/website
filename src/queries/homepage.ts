import type { ModeChoice } from "#/domain/modes";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { fetchOnlineCount } from "#/api/bancho";
import { fetchActivity, fetchHomepage } from "#/api/homepage";

export const homepageQuery = queryOptions({ queryKey: ["homepage"], queryFn: fetchHomepage });

export const useHomepage = () => useSuspenseQuery(homepageQuery).data;

export const activityQuery = (choice: ModeChoice) =>
  queryOptions({ queryKey: ["homepage", "activity", choice], queryFn: () => fetchActivity(choice) });

export const useActivity = (choice: ModeChoice) => useSuspenseQuery(activityQuery(choice)).data;

export const onlineCountQuery = queryOptions({ queryKey: ["onlineCount"], queryFn: fetchOnlineCount });

/** Returns how many players are in the game, or null if we don't know. */
export const useOnlineCount = () => useSuspenseQuery(onlineCountQuery).data;
