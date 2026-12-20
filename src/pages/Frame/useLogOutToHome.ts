import { useNavigate } from "@tanstack/react-router";
import { useFailureMessage, useMessages } from "#/components/Messages";
import { useI18n } from "#/i18n/I18n";
import { useLogOut } from "#/queries/session";

/** Returns a function that logs out and goes to the homepage, and whether that's going on. */
export const useLogOutToHome = () => {
  const { t } = useI18n();
  const { showAfter } = useMessages();
  const navigate = useNavigate();
  const showFailure = useFailureMessage({});
  const { mutate, isPending, isSuccess } = useLogOut();
  const logOut = () => {
    mutate(undefined, {
      onSuccess: () => {
        showAfter(navigate({ to: "/" }), "success", t("Successfully logged out."));
      },
      onError: showFailure,
    });
  };
  return { logOut, isLoggingOut: isPending || isSuccess };
};
