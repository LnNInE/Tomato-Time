const SHANGHAI_OFFSET_MS = 8 * 60 * 60 * 1000;

/** Monday 00:00 in Asia/Shanghai, stored as its equivalent UTC instant. */
export function startOfWeekMonday(date = new Date()) {
  const shanghai = new Date(date.getTime() + SHANGHAI_OFFSET_MS);
  const day = shanghai.getUTCDay();
  shanghai.setUTCDate(shanghai.getUTCDate() - (day === 0 ? 6 : day - 1));
  return new Date(Date.UTC(
    shanghai.getUTCFullYear(),
    shanghai.getUTCMonth(),
    shanghai.getUTCDate(),
  ) - SHANGHAI_OFFSET_MS);
}

/** The first day of the current calendar month at 00:00 in Asia/Shanghai. */
export function startOfShanghaiMonth(date = new Date()) {
  const shanghai = new Date(date.getTime() + SHANGHAI_OFFSET_MS);
  return new Date(Date.UTC(shanghai.getUTCFullYear(), shanghai.getUTCMonth(), 1) - SHANGHAI_OFFSET_MS);
}

/** Stable client-side key for detecting the Monday 00:00 Shanghai rollover. */
export function getShanghaiWeekKey(date = new Date()) {
  return String(startOfWeekMonday(date).getTime());
}
