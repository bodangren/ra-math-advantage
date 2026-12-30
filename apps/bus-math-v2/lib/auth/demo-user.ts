export function isDemoUsername(username: string) {
  return /^demo_(admin|teacher|student)$/i.test(username);
}
