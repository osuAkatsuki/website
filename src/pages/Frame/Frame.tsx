import { useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { MessageBar, ShownMessage } from "#/components/Messages";
import { TrustedHtml } from "#/components/TrustedHtml";
import { accountStateOf } from "#/domain/privileges";
import { RichText, useI18n } from "#/i18n/I18n";
import { useReloadForOtherPlayer, useSession } from "#/queries/session";
import { useWebsite } from "#/queries/website";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { NavigationProgress } from "./NavigationProgress";
import "./Frame.css";

/** What's around every page: the navigation, messages and the footer. */
export const Frame = ({ children }: { children: ReactNode }) => {
  const { t } = useI18n();
  useReloadForOtherPlayer();
  const page = useRouterState({ select: ({ matches }) => matches.at(-1)?.pathname });

  return (
    <>
      <a className="skip-link" href="#content">
        {t("Skip to content")}
      </a>
      <NavigationProgress />
      <div id="app">
        <Navbar />
        <main id="content" tabIndex={-1}>
          <div id="messages-container" role="status">
            <RestrictionNotice />
            <ShownMessage />
            <Announcements />
          </div>
          {children}
        </main>
      </div>
      {/* Each page has its own, as it's somewhere else on every one, and would jump there. */}
      <Footer key={page} />
    </>
  );
};

const RestrictionNotice = () => {
  const user = useSession();
  if (!user || accountStateOf(user.privileges) !== "restricted") return null;
  return (
    <MessageBar type="warning">
      <RichText text="Your account is currently in restricted mode, and will not be able to perform certain actions. Your profile has been hidden from normal users. Please read our page about <a href='/doc/restrictions_appeals'>restrictions & appeals</a> to figure out what to do next." />
    </MessageBar>
  );
};

/** What staff want everybody to know. */
const Announcements = () => {
  const { t } = useI18n();
  const website = useWebsite();
  return (
    <>
      {website.alert && (
        <MessageBar type="info">
          <TrustedHtml html={website.alert} />
        </MessageBar>
      )}
      {website.game_maintenance && (
        <MessageBar type="warning">
          {t(
            "Akatsuki's score submission is currently in maintenance mode. You will not be allowed to submit scores for the time being.",
          )}
        </MessageBar>
      )}
      {website.website_maintenance && (
        <MessageBar type="warning">
          {t(
            "The Akatsuki website is currently in maintenance mode, and access has been limited for normal users.",
          )}
        </MessageBar>
      )}
    </>
  );
};
