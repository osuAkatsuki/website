import { Content } from "#/components/Content";
import { RichText, useI18n } from "#/i18n/I18n";
import { useSession } from "#/queries/session";
import { Perks } from "./Perks";
import { PremiumHero } from "./PremiumHero";
import { Purchase } from "./Purchase";
import { Showcase } from "./Showcase";
import "#/styles/hero.css";
import "#/styles/cards.css";
import "./Premium.css";

export const Premium = () => {
  const user = useSession();
  return (
    <Content>
      <div className="homepage-main wide-main">
        <PremiumHero />
        <Showcase />
        <Perks />
        {user && <Purchase buyer={user} />}
        <SmallPrint />
      </div>
    </Content>
  );
};

const SmallPrint = () => {
  const { t } = useI18n();
  return (
    <div className="premium-small-print">
      <section className="info-card">
        <h2>{t("Akatsuki is (unfortunately) not cheap to run")}</h2>
        <p>
          {t(
            "Our platform is free-to-win, and relies on donations from users, in the form of subscriptions.",
          )}
        </p>
        <p>
          {t(
            "All money received from donations go towards server, development, maintenance and other costs associated with running Akatsuki.",
          )}
        </p>
      </section>
      <section className="info-card">
        <h2>{t("Disclaimer of Terms & Liability")}</h2>
        <p>
          <RichText text="<b>Akatsuki<sup>+</sup> purchases are non-refundable, and do not exempt you from <a href='/doc/tos'>Akatsuki's Terms of Service</a>.</b>" />
        </p>
        <p>
          <RichText text="For any support or questions, please either open a ticket in our <a href='/discord'>Discord server</a> (fastest) or send an email to <code>support@akatsuki.gg</code>." />
        </p>
      </section>
    </div>
  );
};
