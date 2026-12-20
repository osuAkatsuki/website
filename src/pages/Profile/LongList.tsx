import type { ReactNode } from "react";
import { ActionButton } from "#/components/ActionButton";
import { EmptyState } from "#/components/EmptyState";
import { useI18n } from "#/i18n/I18n";
import { useFailureMessage } from "#/components/Messages";
import "./LongList.css";

interface LongListProps {
  hasMore: boolean;
  isLoadingMore: boolean;
  loadMore: () => Promise<unknown>;
  children: readonly ReactNode[];
}

/** Scores or beatmaps, with a button that loads more. */
export const LongList = ({ hasMore, isLoadingMore, loadMore, children }: LongListProps) => {
  const { t } = useI18n();
  const showFailure = useFailureMessage({});
  return (
    <div className="score-data">
      {children.length === 0 ? (
        <EmptyState title={t("No scores yet")} description={t("Play some maps to see scores here")} />
      ) : (
        <>
          <div className="scores">{children}</div>
          <div className="extra-block">
            <ActionButton
              className={`show-button${hasMore ? "" : " disabled"}`}
              disabled={!hasMore}
              busy={isLoadingMore}
              onClick={() => {
                loadMore().catch(showFailure);
              }}
            >
              {t("Load more")}
            </ActionButton>
          </div>
        </>
      )}
    </div>
  );
};
