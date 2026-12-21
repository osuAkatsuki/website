import { Link } from "@tanstack/react-router";
import { TimeAgo } from "#/components/TimeAgo";
import { pricePerMonth } from "#/domain/premium";
import { RichText, useI18n } from "#/i18n/I18n";
import { usePremium } from "#/queries/premium";
import { useSession } from "#/queries/session";
import { ProfileSample } from "./ProfileSample";
import "#/styles/buttons.css";
import "./PremiumHero.css";

/** What Akatsuki+ is and what it costs, next to what it does to one's profile. */
export const PremiumHero = () => {
  const { t } = useI18n();
  const user = useSession();
  return (
    <section className="premium-hero">
      <div className="premium-intro">
        <h1 className="premium-title">
          Akatsuki<sup>+</sup>
        </h1>
        <p className="premium-tagline">{t("Make Akatsuki yours, and help to keep it running.")}</p>
        <p className="premium-price">
          <RichText text="<b>${{ price }}</b> USD per month" values={{ price: pricePerMonth }} />
        </p>
        {user ? (
          <NextStep />
        ) : (
          <Link to="/login" search={{ redir: "/premium" }} className="btn-primary">
            <span>
              <RichText text="Log in to get Akatsuki<sup>+</sup>" />
            </span>
          </Link>
        )}
        <p className="premium-once">
          {t("You pay once for as long as you like. It doesn't renew by itself.")}
        </p>
      </div>
      <ProfileSample player={user} />
    </section>
  );
};

/** Leads to the purchase. Players who have Akatsuki+ see until when. */
const NextStep = () => {
  const { t } = useI18n();
  const { has_premium: isMember, expiration } = usePremium();
  if (!isMember) {
    return (
      <a href="#purchase" className="btn-primary">
        <span>
          <RichText text="Get Akatsuki<sup>+</sup>" />
        </span>
      </a>
    );
  }
  return (
    <>
      <p className="premium-membership">
        <i className="fa-solid fa-heart" aria-hidden="true" />
        <span>
          <RichText
            text="Your Akatsuki<sup>+</sup> expires <b>{{ time }}</b>. Thank you for supporting us!"
            values={{ time: <TimeAgo date={new Date(expiration)} /> }}
          />
        </span>
      </p>
      <a href="#purchase" className="btn-primary">
        {t("Add more months")}
      </a>
    </>
  );
};
