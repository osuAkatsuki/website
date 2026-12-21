import { Content } from "#/components/Content";
import { TimeAgo } from "#/components/TimeAgo";
import { RichText, useI18n } from "#/i18n/I18n";
import { usePremium } from "#/queries/premium";
import { useSession } from "#/queries/session";
import { Benefits } from "./Benefits";
import { Purchase } from "./Purchase";
import "#/styles/hero.css";
import "#/styles/cards.css";
import "./Premium.css";

export const Premium = () => {
  const { t } = useI18n();
  const user = useSession();
  return (
    <Content>
      <div className="hero-section hero-tall">
        <div className="hero-content">
          <h1 className="page-title">{t("Akatsuki+ Membership")}</h1>
          <p className="page-tagline premium-lead">{t("Akatsuki is (unfortunately) not cheap to run")}</p>
          <p className="page-tagline">
            {t(
              "Our platform is free-to-win, and relies on donations from users, in the form of subscriptions.",
            )}
          </p>
        </div>
      </div>
      <div className="homepage-main premium-main">
        {user && <Thanks />}
        <p className="info-card premium-note">
          <RichText text="Akatsuki<sup>+</sup> is a combination of the old supporter & premium tiers, to unify & create a more affordable subscription" />
        </p>
        <h2 className="page-heading">{t("Here's what we have to offer")}</h2>
        <Benefits />
        {user ? (
          <>
            <h2 className="page-heading">{t("Here's what we ask for in return")}</h2>
            <section className="info-card premium-purchase">
              <Purchase buyer={user} />
            </section>
            <h2 className="page-heading">{t("I've donated, now what?")}</h2>
            <div className="info-card premium-text">
              <p>
                {t("Payments are processed automatically and generally apply within 5 minutes of purchase.")}
              </p>
              <p>
                <RichText text="For any support or questions, please either open a ticket in our <a href='/discord'>Discord server</a> (fastest) or send an email to <code>support@akatsuki.gg</code>." />
              </p>
            </div>
          </>
        ) : (
          <p className="info-card premium-sign-in">
            <RichText text="Please sign into your account to purchase Akatsuki<sup>+</sup>" />
          </p>
        )}
        <h2 className="page-heading">{t("Disclaimer of Terms & Liability")}</h2>
        <div className="info-card premium-text">
          <p>
            {t(
              "All money received from donations go towards server, development, maintenance and other costs associated with running Akatsuki.",
            )}
          </p>
          <p>
            <RichText text="<b>Akatsuki<sup>+</sup> purchases are non-refundable, and do not exempt you from <a href='/doc/tos'>Akatsuki's Terms of Service</a>.</b>" />
          </p>
        </div>
      </div>
    </Content>
  );
};

/** Thanks players who have Akatsuki+. */
const Thanks = () => {
  const { has_premium: isMember, expiration } = usePremium();
  if (!isMember) return null;
  return (
    <section className="info-card premium-thanks">
      <h2>
        <i className="fa-solid fa-heart" aria-hidden="true" />{" "}
        <RichText text="You are an Akatsuki<sup>+</sup> member!" />
      </h2>
      <p>
        <RichText
          text="Your Akatsuki<sup>+</sup> expires <b>{{ time }}</b>. Thank you for supporting us!"
          values={{ time: <TimeAgo date={new Date(expiration)} /> }}
        />{" "}
        {"<3"}
      </p>
    </section>
  );
};
