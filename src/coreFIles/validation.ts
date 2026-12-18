import type { Credentials } from "../types/auth";
import type { Audience, NotificationRequest } from "../types/admin";

export function validateCredentials({ email, password }: Credentials) {
  const errors: Partial<Record<keyof Credentials, string>> = {};
  const address = email.trim();
  if (!address) errors.email = "Email is required.";
  else if (address.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
    errors.email = "Enter a valid email address of up to 254 characters.";
  }
  if (Array.from(password).length < 12) errors.password = "Use at least 12 characters.";
  else if (new TextEncoder().encode(password).length > 72) {
    errors.password = "Password must be at most 72 UTF-8 bytes.";
  }
  return errors;
}

export function buildNotification(
  title: string, body: string, audience: Audience | "", selected: string[],
): NotificationRequest {
  const message = { title: title.trim(), body: body.trim() };
  if (!message.title || message.title.length > 100) throw new Error("Enter a title of 1–100 characters.");
  if (!message.body || message.body.length > 500) throw new Error("Enter a message of 1–500 characters.");
  if (audience === "all") return { ...message, all: true };
  if (audience !== "selected") throw new Error("Choose an audience.");
  const ids = [...new Set(selected.map(id => id.toLowerCase()))];
  if (!ids.length || ids.length > 500 || ids.some(id => !/^[a-f0-9]{24}$/.test(id))) {
    throw new Error("Select 1–500 unique users with valid IDs.");
  }
  return { ...message, user_ids: ids };
}
