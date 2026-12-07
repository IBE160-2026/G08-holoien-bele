import { dictionary } from "@zxcvbn-ts/language-common";

export const usernameHelp = "3-24 characters. Use letters (A-Z or a-z), numbers (0-9) or underscores (_). Usernames are not case-sensitive.";
export const passwordHelp = "15-128 characters. Spaces are allowed. No required mix of capitals, numbers or symbols. Common passwords are not accepted.";
export const usernameTaken = "That username is already taken.";
export type FieldErrors = { username?: string; password?: string };
const commonPasswords = new Set(dictionary["passwords-common"].map(word => word.normalize("NFC").toLowerCase()));

export function normalizeUsername(username: unknown) {
  const displayName = typeof username === "string" ? username.trim() : "";
  return { displayName, usernameKey: displayName.toLowerCase(), valid: /^[A-Za-z0-9_]{3,24}$/.test(displayName) };
}

export function normalizePassword(password: unknown) {
  return typeof password === "string" ? password.normalize("NFC") : "";
}

export function allowedPasswordLength(normalized: string) {
  if (normalized.length < 15 || normalized.length > 256) return false;
  const length = Array.from(normalized).length;
  return length >= 15 && length <= 128;
}

export function validateRegistration(username: unknown, password: unknown) {
  const { displayName, usernameKey, valid } = normalizeUsername(username);
  const normalizedPassword = normalizePassword(password);
  const errors: FieldErrors = {};
  if (!valid) {
    errors.username = "Username must be 3-24 characters using only letters, numbers or underscores.";
  }
  if (!allowedPasswordLength(normalizedPassword)) {
    errors.password = "Password must be between 15 and 128 characters.";
  } else if (commonPasswords.has(normalizedPassword.toLowerCase())) {
    errors.password = "Choose a less common password.";
  }
  return { displayName, usernameKey, normalizedPassword, errors };
}
