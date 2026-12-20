import { useMutation, useQueryClient } from "@tanstack/react-query";
import { exportData } from "#/api/dataExport";
import { useI18n } from "#/i18n/I18n";
import { sessionQuery } from "./session";

/**
 * Gets everything that we store about the player as a file. It takes their password. `save` is also called if they have
 * gone to another page meanwhile, but not if they have logged out.
 */
export const useExportData = (playerId: number, save: (archive: Blob) => void) => {
  const queryClient = useQueryClient();
  const { language } = useI18n();
  return useMutation({
    mutationFn: (password: string) => exportData(password, language),
    onSuccess: (archive) => {
      if (queryClient.getQueryData(sessionQuery.queryKey)?.id === playerId) save(archive);
    },
  });
};
