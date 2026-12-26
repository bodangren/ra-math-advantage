// Omit 0, 1, 2, 5, 6, 8, I, L and O so students can read a code across the room.
export const classAlphabet = "ABCDEFGHJKMNPQRSTUVWXYZ3479";

export function normalizeClassCode(input: string): string | null {
  const code = input.trim();
  if (code.length >= 12 && code.length <= 80) return code;
  if (!/^[a-zA-Z0-9]{8}$/.test(code)) return null;
  const upper = code.toUpperCase();
  return [...upper].every((character) => classAlphabet.includes(character)) ? upper : null;
}
