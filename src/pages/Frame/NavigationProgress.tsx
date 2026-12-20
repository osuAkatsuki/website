import { useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { useHasMissingParts } from "#/components/missingParts";
import { isSamePage } from "#/domain/pages";
import { useI18n } from "#/i18n/I18n";
import "./NavigationProgress.css";

/**
 * A line at the top from a click until everything on the next page is there. It connects the moments in between: the old
 * page, the new one, and its parts that arrive later. Changes within a page are shown where they happen instead.
 */
export const NavigationProgress = () => {
  const { t } = useI18n();
  const isNavigating = useRouterState({
    select: ({ status, location, resolvedLocation }) =>
      status === "pending" && !isSamePage(resolvedLocation?.pathname ?? "", location.pathname),
  });
  const hasMissingParts = useHasMissingParts();
  const [navigation, setNavigation] = useState({ count: 0, isRunning: false });

  const isRunning = isNavigating || (navigation.isRunning && hasMissingParts);
  if (isRunning !== navigation.isRunning) {
    setNavigation({ count: navigation.count + (isRunning ? 1 : 0), isRunning });
  }

  if (navigation.count === 0) return null;
  return (
    <div
      key={navigation.count}
      className={`navigation-progress ${isRunning ? "running" : "complete"}`}
      role="progressbar"
      aria-label={t("Loading...")}
      aria-hidden={!isRunning}
    />
  );
};
