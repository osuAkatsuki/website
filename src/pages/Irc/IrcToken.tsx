import { ActionButton } from "#/components/ActionButton";
import { Content } from "#/components/Content";
import { useFailureMessage, useMessages } from "#/components/Messages";
import { RichText, useI18n } from "#/i18n/I18n";
import { useMakeIrcToken } from "#/queries/settings";
import "#/styles/buttons.css";
import "#/styles/hero.css";
import "#/styles/cards.css";

export const IrcToken = () => {
  const { t } = useI18n();
  const { show } = useMessages();
  const showFailure = useFailureMessage({});
  const makeToken = useMakeIrcToken();
  return (
    <Content>
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="page-title">{t("IRC token")}</h1>
          <p className="page-tagline">
            {t(
              "With an IRC token, you can use Akatsuki's chat from an IRC program. Treat it like a password, and never give it to anybody.",
            )}
          </p>
          <div className="hero-buttons">
            <ActionButton
              className="btn-primary"
              busy={makeToken.isPending}
              onClick={() => {
                makeToken.mutate(undefined, {
                  onSuccess: (token) => {
                    show(
                      "success",
                      <RichText
                        text="This is your new IRC token, which replaces the old one: <code>{{ token }}</code><br>Copy it now, as we only show it once, and keep it to yourself."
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
