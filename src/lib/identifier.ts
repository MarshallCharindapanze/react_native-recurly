export type IdentifierMethod = "email" | "phone" | "username";

/** Phone numbers must reach Clerk in E.164 format: "+263771234567". */
export function normalizePhone(value: string) {
  return value.replace(/[\s()-]/g, "");
}

export function looksLikePhone(value: string) {
  return /^\+?[\d\s()-]{7,}$/.test(value.trim());
}

/** Tidies whatever the user typed into the single "email, phone or username" field. */
export function normalizeIdentifier(value: string) {
  const trimmed = value.trim();
  return looksLikePhone(trimmed) ? normalizePhone(trimmed) : trimmed;
}

/** Returns an error message, or null if the value is fine for the chosen method. */
export function validateIdentifier(method: IdentifierMethod, value: string): string | null {
  const v = value.trim();
  if (!v) {
    return method === "email"
      ? "Enter your email address."
      : method === "phone"
        ? "Enter your phone number."
        : "Choose a username.";
  }
  if (method === "email" && !/^\S+@\S+\.\S+$/.test(v)) return "That email address doesn't look right.";
  if (method === "phone" && !/^\+\d{7,15}$/.test(normalizePhone(v))) {
    return "Enter the number with your country code, e.g. +263 77 123 4567.";
  }
  if (method === "username" && !/^[a-zA-Z0-9_-]{4,64}$/.test(v)) {
    return "Usernames need 4–64 letters, numbers, _ or -.";
  }
  return null;
}
