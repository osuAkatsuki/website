/** How far ahead of the real time the tests are, so that "1 month ago" is as long on any day. */
export const ahead = Date.UTC(2026, 11, 24, 12) - Date.now();

/**
 * Runs on the website's server and on every page that the tests open, with the same `ahead`, as their clocks have to
 * agree. Both get its source, so it can't use anything from outside.
 */
export const setClock = (by: number) => {
  const RealDate = Date;
  const now = () => RealDate.now() + by;
  globalThis.Date = new Proxy(RealDate, {
    construct: (target, given: [] | [number], newTarget) =>
      Reflect.construct(target, given.length > 0 ? given : [now()], newTarget) as Date,
    get: (target, name): unknown => (name === "now" ? now : Reflect.get(target, name)),
  });
};
