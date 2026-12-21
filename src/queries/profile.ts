import { type QueryClient, queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { fetchIsOnline } from "#/api/bancho";
import {
  type AchievementsChoice,
  fetchAchievements,
  fetchDans,
  fetchProfile,
  fetchUserpage,
} from "#/api/profile";
import type { LanguageCode } from "#/domain/languages";
import { loadMedalTexts } from "#/i18n/loadTexts";

/** Everything about a player is below this key. */
export const profileKey = (playerId: number) => ["profile", playerId];

/** Loads profiles again, because something that they show was changed. */
export const refreshProfiles = (queryClient: QueryClient) =>
  queryClient.invalidateQueries({ queryKey: ["profile"] });

export const profileQuery = (playerId: number) =>
  queryOptions({ queryKey: profileKey(playerId), queryFn: () => fetchProfile(playerId) });

/** Returns a player that the page has loaded, so there is one. */
export const useProfile = (playerId: number) => {
  const { data } = useSuspenseQuery(profileQuery(playerId));
  if (!data) throw new Error(`There is no player with the id ${playerId}.`);
  return data;
};

export const userpageQuery = (playerId: number) =>
  queryOptions({ queryKey: [...profileKey(playerId), "userpage"], queryFn: () => fetchUserpage(playerId) });

export const useUserpage = (playerId: number) => useSuspenseQuery(userpageQuery(playerId)).data;

export const isOnlineQuery = (playerId: number) =>
  queryOptions({ queryKey: [...profileKey(playerId), "online"], queryFn: () => fetchIsOnline(playerId) });

/** Returns if a player is in the game, or null if we don't know. */
export const useIsOnline = (playerId: number) => useSuspenseQuery(isOnlineQuery(playerId)).data;

/** The achievements have their names in the language of the page, so that it doesn't need those of all others. */
export const achievementsQuery = (choice: AchievementsChoice, language: LanguageCode) =>
  queryOptions({
    queryKey: [...profileKey(choice.playerId), "achievements", choice, language],
    queryFn: async () => {
      const [achievements, texts] = await Promise.all([fetchAchievements(choice), loadMedalTexts(language)]);
      return achievements.map((achievement) => ({
        ...achievement,
        name: texts[achievement.name] ?? achievement.name,
        description: texts[achievement.description] ?? achievement.description,
      }));
    },
  });

export const useAchievements = (choice: AchievementsChoice, language: LanguageCode) =>
  useSuspenseQuery(achievementsQuery(choice, language)).data;

export const dansQuery = (playerId: number) =>
  queryOptions({ queryKey: [...profileKey(playerId), "dans"], queryFn: () => fetchDans(playerId) });

export const useDans = (playerId: number) => useSuspenseQuery(dansQuery(playerId)).data;
