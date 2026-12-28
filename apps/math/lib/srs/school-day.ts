const DAY_MS = 86_400_000;
// The school uses Asia/Bangkok. It is UTC+7 all year, with no daylight saving time.
// Change the school time zone only here.
export const SCHOOL_TIME_ZONE = "Asia/Bangkok";
const SCHOOL_UTC_OFFSET_MS = 7 * 3_600_000;

/** Returns the start of the school day that contains this time. */
export function schoolDayStart(timestamp: number): number {
  return Math.floor((timestamp + SCHOOL_UTC_OFFSET_MS) / DAY_MS) * DAY_MS - SCHOOL_UTC_OFFSET_MS;
}
