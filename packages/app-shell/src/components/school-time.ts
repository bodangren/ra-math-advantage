const schoolDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Shanghai",
  day: "numeric",
  month: "short",
  year: "numeric",
});
const schoolClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Shanghai",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

export function formatSchoolDate(value: number | string) {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? schoolDate.format(date) : "Date unavailable";
}

export function formatSchoolTime(value: number | string) {
  const date = new Date(value);
  return Number.isFinite(date.getTime())
    ? `${schoolDate.format(date)}, ${schoolClock.format(date)} Beijing time`
    : "Time unavailable";
}
