import { ActionButton } from "#/components/ActionButton";
import { Content } from "#/components/Content";
import { useFailureMessage, useMessages } from "#/components/Messages";
import { RichText, useI18n } from "#/i18n/I18n";
import { useMakeIrcToken } from "#/queries/settings";

export const IrcToken = () => {
  const { t } = useI18n();
  const { show } = useMessages();
  const showFailure = useFailureMessage({});
  const makeToken = useMakeIrcToken();
  return (
    <Content>
      <h1 className="sr-only">{t("IRC token")}</h1>
      <div className="ui container">
        <div className="ui segments">
          <div className="ui segment">
            {t(
              "Here you can generate a new IRC token. You can use it to connect to Akatsuki's chat using IRC. Remember that your IRC token is like a password, anyone who knows it, has access to your account.",
            )}
          </div>
          <div className="ui right aligned segment">
            <ActionButton
              className="ui right blue button"
              busy={makeToken.isPending}
              onClick={() => {
                makeToken.mutate(undefined, {
                  onSuccess: (token) => {
                    show(
                      "success",
                      <RichText
                        text="Your new IRC token is <code>{{ token }}</code>. The old IRC token is not valid anymore.<br>Keep it safe, don't show it around, and store it now! We won't show it to you again."
                        values={{ token }}
                      />,
                    );
                  },
                  onError: showFailure,
                });
              }}
            >
              {t("Generate a new token!")}
            </ActionButton>
          </div>
        </div>
      </div>
    </Content>
  );
};
