import { useSyncExternalStore } from "react";

const never = () => () => undefined;
const own = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const onServer = () => "UTC";

/** Returns the visitor's time zone. The server doesn't know it, so it's UTC until the page works in the browser. */
export const useTimeZone = (): string => useSyncExternalStore(never, own, onServer);
