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
  const { mutateAsync, isPending, isSuccess } = useLogOut();
  const logOut = () => {
    // The menu with the button closes meanwhile. `mutate` would forget what comes afterwards.
    mutateAsync().then(() => {
      showAfter(navigate({ to: "/" }), "success", t("Successfully logged out."));
    }, showFailure);
  };
  return { logOut, isLoggingOut: isPending || isSuccess };
};
