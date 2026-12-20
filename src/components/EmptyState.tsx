import "./EmptyState.css";

interface EmptyStateProps {
  title: string;
  description?: string;
}

/** What's shown where there is nothing to show. */
export const EmptyState = ({ title, description }: EmptyStateProps) => (
  <div className="empty-state">
    <div className="empty-state-title">{title}</div>
    {description && <div className="empty-state-description">{description}</div>}
  </div>
);
