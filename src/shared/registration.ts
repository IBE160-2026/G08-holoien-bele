import { dictionary } from "@zxcvbn-ts/language-common";

export const usernameHelp = "3-24 characters. Use letters (A-Z or a-z), numbers (0-9) or underscores (_). Usernames are not case-sensitive.";
export const passwordHelp = "15-128 characters. Spaces are allowed. No required mix of capitals, numbers or symbols. Common passwords are not accepted.";
export const usernameTaken = "That username is already taken.";
export type FieldErrors = { username?: string; password?: string };
const commonPasswords = new Set(dictionary["passwords-common"].map(word => word.normalize("NFC").toLowerCase()));

export function validateRegistration(username: unknown, password: unknown) {
  const displayName = typeof username === "string" ? username.trim() : "";
  const normalizedPassword = typeof password === "string" ? password.normalize("NFC") : "";
  const length = Array.from(normalizedPassword).length;
  const errors: FieldErrors = {};
  if (!/^[A-Za-z0-9_]{3,24}$/.test(displayName)) {
    errors.username = "Username must be 3-24 characters using only letters, numbers or underscores.";
  }
  if (length < 15 || length > 128) {
    errors.password = "Password must be between 15 and 128 characters.";
  } else if (commonPasswords.has(normalizedPassword.toLowerCase())) {
    errors.password = "Choose a less common password.";
  }
  return { displayName, usernameKey: displayName.toLowerCase(), normalizedPassword, errors };
}
