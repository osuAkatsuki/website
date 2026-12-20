import { queryOptions, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { fetchBadgeMembers } from "#/api/badges";

export const badgeMembersQuery = (badgeId: number) =>
  queryOptions({
    queryKey: ["badges", "members", badgeId],
    queryFn: () => fetchBadgeMembers(badgeId),
    staleTime: 300_000,
  });

export const useBadgeMembers = (badgeId: number) => useSuspenseQuery(badgeMembersQuery(badgeId)).data;

/** The same for what a page doesn't show at first. It's undefined until it's there. */
export const useLaterBadgeMembers = (badgeId: number) => useQuery(badgeMembersQuery(badgeId)).data;
