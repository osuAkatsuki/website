import type { ReactNode } from "react";
import { RichText, useI18n } from "#/i18n/I18n";

/** What players get for their money. */
export const Benefits = () => {
  const { t } = useI18n();
  return (
    <div className="ui internally celled stackable grid">
      <div className="row">
        <Benefit title={t("Change your identity")}>
          <RichText text="<b>Tired of your current username?</b> Now you can have as many as you want! Now available self-serve for you to change as you desire in your user settings." />
        </Benefit>
        <Benefit title={t("Start from scratch")}>
          <RichText text="Looking to go SS-only? Switching to mouse or tablet? Or just want a clean slate? <b>Start fresh</b> with a selective wipe of your stats at any time via a support ticket or email!" />
        </Benefit>
        <Benefit title={<RichText text="Akatsuki<sup>+</sup> membership flair" />}>
          <RichText text="You will get a special <b>Akatsuki<sup>+</sup> badge</b>, a <b>colored username in-game</b>, and <b>an Akatsuki<sup>+</sup> role in our Discord</b> to show everyone you've decided to support us!" />
        </Benefit>
        <Benefit title={t("Customize your profile")}>
          <RichText text="Thinking of <b>spicing your profile up with some hummus</b>? Want access to our custom badge editor? With Akatsuki<sup>+</sup>, we've got you covered!" />
        </Benefit>
      </div>
      <div className="row">
        <Benefit title={t("Force score overwrites")}>
          <RichText text="Get a super cool new score, but it didn't overwrite? Use the Akatsuki<sup>+</sup> <code>!overwrite</code> command to force your new score to overwrite your best!" />
        </Benefit>
        <Benefit title={t("Leaderboard preferences")}>
          <RichText text="<b>Customize ui preferences for in-game leaderboards!</b> Change between score & pp for Vanilla leaderboards, and customize the number of records in each leaderboard." />
        </Benefit>
        <Benefit title={t("View your followers")}>
          <RichText text="<b>View who follows you</b>, along with your mutual friends. Eventually, we intend to create a more advanced display of gameplay and social stats for Akatsuki<sup>+</sup> members." />
        </Benefit>
        <Benefit title={t("DM-only commands in public channels")}>
          <RichText text="Akatsuki<sup>+</sup> members can use dm-only commands like <code>!last</code>, <code>!request</code>, etc. in public chat channels in-game." />
        </Benefit>
      </div>
    </div>
  );
};

const Benefit = ({ title, children }: { title: ReactNode; children: ReactNode }) => (
  <div className="four wide column">
    <h3 className="ui header">{title}</h3>
    {children}
  </div>
);
