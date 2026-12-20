import { useMutation } from "@tanstack/react-query";
import { exportData } from "#/api/dataExport";
import { useI18n } from "#/i18n/I18n";

/** Gets everything that we store about the player as a file. It takes their password. */
export const useExportData = () => {
  const { language } = useI18n();
  return useMutation({ mutationFn: (password: string) => exportData(password, language) });
};
