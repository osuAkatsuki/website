import type { Account, Service } from "#/api/connections";
import { ActionButton } from "#/components/ActionButton";
import { useFailureMessage, useMessages } from "#/components/Messages";
import { useI18n } from "#/i18n/I18n";
import { useUnlink } from "#/queries/connections";
import { useServiceDescription } from "./useServiceDescription";
import "#/styles/buttons.css";

interface LinkedAccountProps {
  service: Service;
  account: Account;
}

export const LinkedAccount = ({ service, account }: LinkedAccountProps) => {
  const { t } = useI18n();
  const { show } = useMessages();
  const showFailure = useFailureMessage({});
  const unlink = useUnlink();
  const { name, logo, unlinkedText, accountNames, profileUrl, pictureUrl } = useServiceDescription(service);
  const [title, subtitle] = accountNames(account);
  return (
    <div className={`connection-card connection-${service}`}>
      <div className="connection-card-header">
        <div className="connection-provider">
          <span className="connection-provider-mark">{logo}</span>
          <span>{name}</span>
        </div>
        <span className="connection-status">{t("Linked")}</span>
      </div>
      <div className="connection-identity">
        {pictureUrl ? (
          <div className="connection-avatar">
            <img src={pictureUrl(account)} alt="" />
          </div>
        ) : (
          <div className="connection-avatar connection-provider-avatar">{logo}</div>
        )}
        <div className="connection-identity-copy">
          <strong>{title}</strong>
          <span>{subtitle}</span>
        </div>
      </div>
      <div className="connection-actions">
        <a
          className="btn-primary btn-small connection-button"
          href={profileUrl(account)}
          rel="noreferrer"
          target="_blank"
        >
          {t("View profile")}
        </a>
        <ActionButton
          className="btn-secondary btn-small"
          busy={unlink.isPending}
          onClick={() => {
            unlink.mutate(service, {
              onSuccess: () => {
                show("success", unlinkedText);
              },
              onError: showFailure,
            });
          }}
        >
          {t("Unlink")}
        </ActionButton>
      </div>
    </div>
  );
};
