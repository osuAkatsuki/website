import { useTimeZone } from "#/components/useTimeZone";
import { formatClock, formatDayAndClock } from "#/domain/time";
import { useI18n } from "#/i18n/I18n";

/** A time of the day. The day shows up when somebody points at it. */
export const Clock = ({ time }: { time: string }) => {
  const { language } = useI18n();
  const timeZone = useTimeZone();
  const date = new Date(time);
  return (
    <time dateTime={time} data-tooltip={formatDayAndClock(date, language, timeZone)}>
      {formatClock(date, timeZone)}
    </time>
  );
};
