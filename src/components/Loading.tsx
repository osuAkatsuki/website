import { useQueryClient } from "@tanstack/react-query";
import { CatchBoundary } from "@tanstack/react-router";
import { type ReactNode, Suspense, useState } from "react";
import { useI18n } from "#/i18n/I18n";
import { EmptyState } from "./EmptyState";
import { useCountAsMissing } from "./missingParts";
import { useReloadIfOutdated } from "./useReloadIfOutdated";
import "./Loading.css";

interface LoadingProps {
  /**
   * Takes as much space as the children will, so that nothing below it moves. If their height isn't known, use
   * `LoadingRows`, in an element with the class `in-order`. With null, nobody learns that something is missing.
   */
  placeholder: ReactNode;
  /** What to show if it can't be loaded, instead of an error. For what a page can do without. */
  failed?: ReactNode;
  /** Changes with what is loaded. After an error, it's tried again then. */
  resetKey?: string;
  children: ReactNode;
}

/**
 * A part of a page that shows up once its data is there, while the rest can be used already. If it can't be loaded, only
 * this part says so.
 */
export const Loading = ({
  placeholder,
  failed = <LoadingFailed />,
  resetKey = "",
  children,
}: LoadingProps) => {
  const queryClient = useQueryClient();
  const [retries, setRetries] = useState(0);
  return (
    <CatchBoundary
      getResetKey={() => `${resetKey} ${retries}`}
      onCatch={() => {
        // Otherwise they would fail again right away, without asking the API. It may have been the server's request that
        // failed, so the browser tries once more.
        queryClient.removeQueries({ predicate: ({ state }) => state.status === "error" && !state.data });
        if (retries === 0) setRetries(1);
      }}
      errorComponent={({ error }) => <Failed error={error}>{failed}</Failed>}
    >
      <Suspense fallback={placeholder && <Placeholder>{placeholder}</Placeholder>}>{children}</Suspense>
    </CatchBoundary>
  );
};

const Failed = ({ error, children }: { error: unknown; children: ReactNode }) => {
  useReloadIfOutdated(error);
  return children;
};

const Placeholder = ({ children }: { children: ReactNode }) => {
  useCountAsMissing();
  return children;
};

const LoadingFailed = () => {
  const { t } = useI18n();
  return (
    <EmptyState
      title={t(
        "An error occurred while contacting the Akatsuki API. Please report this to an Akatsuki developer.",
      )}
    />
  );
};

interface LoadingRowsProps {
  rows: number;
  /** What the rows will be, for their height. */
  className?: string;
}

/** Grey boxes in place of a list. */
export const LoadingRows = ({ rows, className = "" }: LoadingRowsProps) => {
  const { t } = useI18n();
  return (
    <div className={`loading-rows ${className}`}>
      <span className="sr-only">{t("Loading...")}</span>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="loading-row" />
      ))}
    </div>
  );
};
