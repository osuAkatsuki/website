import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import {
  type ChangedCredentials,
  fetchSettings,
  makeIrcToken,
  rename,
  saveCredentials,
  saveSettings,
} from "#/api/settings";
import { useI18n } from "#/i18n/I18n";
import { refreshProfiles } from "./profile";
import { sessionQuery, startOver } from "./session";

export const settingsQuery = queryOptions({ queryKey: ["settings"], queryFn: fetchSettings });

export const useSettings = () => useSuspenseQuery(settingsQuery).data;

export const useSaveSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveSettings,
    onSuccess: (saved) => {
      queryClient.setQueryData(settingsQuery.queryKey, saved);
      void refreshProfiles(queryClient);
      // It has the favourite mode too.
      return queryClient.invalidateQueries(sessionQuery);
    },
  });
};

export const useSaveCredentials = () => {
  const queryClient = useQueryClient();
  const { language } = useI18n();
  return useMutation({
    mutationFn: (changed: ChangedCredentials) => saveCredentials(changed, language),
    onSuccess: () => queryClient.invalidateQueries(settingsQuery),
  });
};

export const useRename = () => {
  const queryClient = useQueryClient();
  // The name is in almost everything that was loaded.
  return useMutation({ mutationFn: rename, onSuccess: () => startOver(queryClient) });
};

export const useMakeIrcToken = () => useMutation({ mutationFn: makeIrcToken });
