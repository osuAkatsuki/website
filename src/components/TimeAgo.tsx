import { formatExactTime, shortTimeAgo, timeAgo } from "#/domain/time";
import { useI18n } from "#/i18n/I18n";
import { useTimeZone } from "./useTimeZone";

interface TimeAgoProps {
  date: Date;
  /** Shows "3d" instead of "3 days ago". */
  short?: boolean;
}

/** Says how long ago something was. The exact time shows up when somebody points at it. */
export const TimeAgo = ({ date, short = false }: TimeAgoProps) => {
  const { t, language } = useI18n();
  const timeZone = useTimeZone();
  const now = new Date();
  const text = short ? (shortTimeAgo(date, now, language) ?? t("now")) : timeAgo(date, now, language);
  return (
    // It can be a second later in the browser than it was on the server.
    <time
      dateTime={date.toISOString()}
      title={formatExactTime(date, language, timeZone)}
      suppressHydrationWarning
    >
      {text}
    </time>
  );
};
