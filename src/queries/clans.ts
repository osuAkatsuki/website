import {
  type QueryClient,
  queryOptions,
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import {
  changeClan,
  type ClanLeaderboardChoice,
  type ClanStatsChoice,
  createClan,
  fetchClan,
  fetchClanPlays,
  fetchClansByFirstPlaces,
  fetchClansByPerformance,
  fetchClanStats,
  fetchOwnClan,
  fetchRankedMembers,
  generateInvite,
  joinClan,
  kickMember,
  leaveClan,
  saveClanBackground,
  saveClanIcon,
  transferClan,
} from "#/api/clans";
import { refreshProfiles } from "./profile";
import { sessionQuery } from "./session";

export const clansByFirstPlacesQuery = (choice: ClanLeaderboardChoice) =>
  queryOptions({
    queryKey: ["clans", "leaderboard", "firstPlaces", choice],
    queryFn: () => fetchClansByFirstPlaces(choice),
  });

export const useClansByFirstPlaces = (choice: ClanLeaderboardChoice) =>
  useSuspenseQuery(clansByFirstPlacesQuery(choice)).data;

export const clansByPerformanceQuery = (choice: ClanLeaderboardChoice) =>
  queryOptions({
    queryKey: ["clans", "leaderboard", "performance", choice],
    queryFn: () => fetchClansByPerformance(choice),
  });

export const useClansByPerformance = (choice: ClanLeaderboardChoice) =>
  useSuspenseQuery(clansByPerformanceQuery(choice)).data;

export const clanQuery = (idOrName: string) =>
  queryOptions({ queryKey: ["clans", "clan", idOrName], queryFn: () => fetchClan(idOrName) });

export const useClan = (id: number) => useSuspenseQuery(clanQuery(String(id))).data;

export const clanStatsQuery = (choice: ClanStatsChoice) =>
  queryOptions({ queryKey: ["clans", "stats", choice], queryFn: () => fetchClanStats(choice) });

export const useClanStats = (choice: ClanStatsChoice) => useSuspenseQuery(clanStatsQuery(choice)).data;

export const rankedMembersQuery = (choice: ClanStatsChoice) =>
  queryOptions({ queryKey: ["clans", "members", choice], queryFn: () => fetchRankedMembers(choice) });

export const useRankedMembers = (choice: ClanStatsChoice) =>
  useSuspenseQuery(rankedMembersQuery(choice)).data;

export const clanPlaysQuery = (choice: ClanStatsChoice) =>
  queryOptions({ queryKey: ["clans", "plays", choice], queryFn: () => fetchClanPlays(choice) });

export const useClanPlays = (choice: ClanStatsChoice) => useSuspenseQuery(clanPlaysQuery(choice)).data;

export const ownClanQuery = queryOptions({ queryKey: ["clans", "own"], queryFn: fetchOwnClan });

/** Returns the clan that the player owns, or null. */
export const useOwnClan = () => useSuspenseQuery(ownClanQuery).data;

/** Loads everything about clans again, and waits for which one the player is in. */
const refreshClans = (queryClient: QueryClient) => {
  // Whoever disbands a clan leaves its page, so there's no need to wait for it.
  void queryClient.invalidateQueries({ queryKey: ["clans"] });
  void refreshProfiles(queryClient);
  return queryClient.invalidateQueries({ queryKey: sessionQuery.queryKey });
};

const useClanMutation = <TData, TVariables>(mutationFn: (variables: TVariables) => Promise<TData>) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => refreshClans(queryClient),
    // What the API refuses is often something that has changed since the page was loaded.
    onError: () => refreshClans(queryClient),
  });
};

export const useJoinClan = () => useClanMutation(joinClan);
export const useLeaveClan = () => useClanMutation(leaveClan);
export const useCreateClan = () => useClanMutation(createClan);
export const useChangeClan = () => useClanMutation(changeClan);
export const useSaveClanIcon = () => useClanMutation(saveClanIcon);
export const useSaveClanBackground = () => useClanMutation(saveClanBackground);
export const useKickMember = () => useClanMutation(kickMember);
export const useTransferClan = () => useClanMutation(transferClan);

export const useGenerateInvite = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: generateInvite,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ownClanQuery.queryKey }),
  });
};
