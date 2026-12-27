export function isAcademicYear(value: string): boolean {
  const years = /^(\d{4})-(\d{4})$/.exec(value);
  return years !== null && Number(years[2]) === Number(years[1]) + 1;
}
