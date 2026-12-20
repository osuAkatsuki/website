import { queryOptions, useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { fetchRecovery, finishRecovery, requestRecovery, type RecoveryRequest } from "#/api/passwordRecovery";
import { useI18n } from "#/i18n/I18n";

export const useRequestRecovery = () => {
  const { language } = useI18n();
  return useMutation({ mutationFn: (request: RecoveryRequest) => requestRecovery(request, language) });
};

export const recoveryQuery = (key: string) =>
  queryOptions({ queryKey: ["password recovery", key], queryFn: () => fetchRecovery(key) });

/** Returns whose password the key is for. The page only loads if it works. */
export const useRecovery = (key: string) => useSuspenseQuery(recoveryQuery(key)).data;

export const useFinishRecovery = () => useMutation({ mutationFn: finishRecovery });
