import type { ReactNode } from "react";
import { ActionButton } from "#/components/ActionButton";
import { EmptyState } from "#/components/EmptyState";
import { useFailureMessage } from "#/components/Messages";
import { useI18n } from "#/i18n/I18n";
import "#/styles/buttons.css";
import "./LongList.css";

interface LongListProps {
  isEmpty: boolean;
  hasMore: boolean;
  isLoadingMore: boolean;
  loadMore: () => Promise<unknown>;
  /** The list. */
  children: ReactNode;
}

/** Scores or beatmaps, with a button below them that loads more. */
export const LongList = ({ isEmpty, hasMore, isLoadingMore, loadMore, children }: LongListProps) => {
  const { t } = useI18n();
  const showFailure = useFailureMessage({});
  if (isEmpty)
    return <EmptyState title={t("No scores yet")} description={t("Play some maps to see scores here")} />;
  return (
    <>
      {children}
      {hasMore && (
        <div className="long-list-more">
          <ActionButton
            className="btn-secondary btn-small"
            busy={isLoadingMore}
            onClick={() => {
              loadMore().catch(showFailure);
            }}
          >
            {t("Show more")}
          </ActionButton>
        </div>
      )}
    </>
  );
};
