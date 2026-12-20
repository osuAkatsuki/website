import type { ReactNode } from "react";
import { Content } from "#/components/Content";
import { MessageBar } from "#/components/Messages";
import { TimeAgo } from "#/components/TimeAgo";
import { RichText, useI18n } from "#/i18n/I18n";
import { usePremium } from "#/queries/premium";
import { useSession } from "#/queries/session";
import { Benefits } from "./Benefits";
import { Purchase } from "./Purchase";
import "./Premium.css";

export const Premium = () => {
  const { t } = useI18n();
  const user = useSession();
  return (
    <Content heading={{ title: t("Akatsuki+ Membership"), picture: "premium" }}>
      <div className="ui container">
        <MessageBar type="warning">
          <RichText text="Akatsuki<sup>+</sup> is a combination of the old supporter & premium tiers, to unify & create a more affordable subscription" />
        </MessageBar>
        {user && <Thanks />}
        <div className="ui segment">
          <h2 className="ui center aligned header">
            {t("Akatsuki is (unfortunately) not cheap to run")}
            <div className="sub header">
              {t(
                "Our platform is free-to-win, and relies on donations from users, in the form of subscriptions.",
              )}
            </div>
          </h2>
          <Divider>{t("Here's what we have to offer")}</Divider>
          <Benefits />
          {user ? (
            <>
              <Divider>{t("Here's what we ask for in return")}</Divider>
              <Purchase buyer={user} />
              <Divider>{t("I've donated, now what?")}</Divider>
              <p className="centered">
                {t("Payments are processed automatically and generally apply within 5 minutes of purchase.")}
                <br />
                <br />
                <RichText text="For any support or questions, please either open a ticket in our <a href='/discord'>Discord server</a> (fastest) or send an email to <code>support@akatsuki.gg</code>." />
              </p>
            </>
          ) : (
            <>
              <div className="ui divider" />
              <h2 className="ui center aligned header">
                <em>
                  <RichText text="Please sign into your account to purchase Akatsuki<sup>+</sup>" />
                </em>
              </h2>
            </>
          )}
          <Divider>{t("Disclaimer of Terms & Liability")}</Divider>
          <p className="centered">
            {t(
              "All money received from donations go towards server, development, maintenance and other costs associated with running Akatsuki.",
            )}
            <br />
            <br />
            <RichText text="<b>Akatsuki<sup>+</sup> purchases are non-refundable, and do not exempt you from <a href='/doc/tos'>Akatsuki's Terms of Service</a>.</b>" />
          </p>
        </div>
      </div>
    </Content>
  );
};

const Divider = ({ children }: { children: ReactNode }) => (
  <h3 className="ui small horizontal divider header">{children}</h3>
);

/** Thanks players who have Akatsuki+. */
const Thanks = () => {
  const { has_premium: isMember, expiration } = usePremium();
  if (!isMember) return null;
  return (
    <div className="ui segment">
      <h2
        className="ui center aligned header no bottom margin"
        style={{ margin: "0 auto", display: "table" }}
      >
        <i className="red heart icon" style={{ fontSize: "90%" }} />
        <div className="content">
          <RichText text="You are an Akatsuki<sup>+</sup> member!" />
        </div>
      </h2>
      <div className="ui centered subtitle">
        <RichText
          text="Your Akatsuki<sup>+</sup> expires <b>{{ time }}</b>. No need to feel guilty for not having donated!"
          values={{ time: <TimeAgo date={new Date(expiration)} /> }}
        />{" "}
        {"<3"}
      </div>
    </div>
  );
};
