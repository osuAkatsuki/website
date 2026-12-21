import { linkUrl, type Service, services } from "#/api/connections";
import { SettingsLayout } from "#/components/SettingsLayout";
import { useI18n } from "#/i18n/I18n";
import { useConnections } from "#/queries/connections";
import { usePlayer } from "#/queries/session";
import { LinkedAccount } from "./LinkedAccount";
import { useServiceDescription } from "./useServiceDescription";
import "./ConnectionSettings.css";
import "#/styles/buttons.css";

export const ConnectionSettings = () => {
  const { t } = useI18n();
  const connections = useConnections();
  const linked = services.flatMap((service) => {
    const account = connections[service];
    return account ? [{ service, account }] : [];
  });
  const others = services.filter((service) => !connections[service]);
  return (
    <SettingsLayout title={t("Connections")} player={usePlayer()}>
      {linked.length > 0 && (
        <section className="info-card connections-section">
          <h2>{t("Linked accounts")}</h2>
          <div className="connections-card-grid">
            {linked.map(({ service, account }) => (
              <LinkedAccount key={service} service={service} account={account} />
            ))}
          </div>
        </section>
      )}
      {others.length > 0 && (
        <section className="info-card connections-section">
          <h2>{t("Add a connection")}</h2>
          <div className="connections-add-list">
            {others.map((service) => (
              <NewConnection key={service} service={service} />
            ))}
          </div>
        </section>
      )}
    </SettingsLayout>
  );
};

const NewConnection = ({ service }: { service: Service }) => {
  const { name, logo, benefit, linkText } = useServiceDescription(service);
  return (
    <div className={`connection-add-row connection-${service}`}>
      <div className="connection-provider">
        <span className="connection-provider-mark">{logo}</span>
        <div className="connection-add-copy">
          <strong>{name}</strong>
          <span>{benefit}</span>
        </div>
      </div>
      <a className="btn-primary btn-small connection-button" href={linkUrl(service)}>
        {linkText}
      </a>
    </div>
  );
};
