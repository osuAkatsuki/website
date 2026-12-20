import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { fetchRecovery, finishRecovery, requestRecovery, type RecoveryRequest } from "#/api/passwordRecovery";
import { useI18n } from "#/i18n/I18n";
import { loadNewest } from "./load";
import { sessionQuery } from "./session";

export const useRequestRecovery = () => {
  const { language } = useI18n();
  return useMutation({ mutationFn: (request: RecoveryRequest) => requestRecovery(request, language) });
};

export const recoveryQuery = (key: string) =>
  queryOptions({ queryKey: ["password recovery", key], queryFn: () => fetchRecovery(key) });

/** Returns whose password the key is for. The page only loads if it works. */
export const useRecovery = (key: string) => useSuspenseQuery(recoveryQuery(key)).data;

/** Saves the new password, which logs the player out everywhere, and returns who is still logged in here. */
export const useFinishRecovery = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (recovery: Parameters<typeof finishRecovery>[0]) => {
      await finishRecovery(recovery);
      queryClient.removeQueries({ type: "inactive" });
      // The password is changed, even if we can't find this out.
      return loadNewest(queryClient, sessionQuery).catch(() => null);
    },
  });
};
