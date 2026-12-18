import Cookies from "js-cookie";
import type { LoginSession } from "../types/auth";

let session: LoginSession | null = null;
let expiryTimer: ReturnType<typeof setTimeout>;
const listeners = new Set<() => void>();

// Remove credentials saved by older versions without restoring them.
if (typeof window !== "undefined") {
  Cookies.remove("LoveTypes");
  localStorage.removeItem("LoveTypes");
  sessionStorage.removeItem("LoveTypes");
}

export function subscribeSession(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function getSession(): LoginSession | null {
  return session && Date.parse(session.expires_at) > Date.now() ? session : null;
}

export function clearSession() {
  clearTimeout(expiryTimer);
  session = null;
  listeners.forEach(listener => listener());
}

export function setSession(next: LoginSession) {
  const remaining = Date.parse(next.expires_at) - Date.now();
  if (!next.email || !next.token || !(remaining > 0)) {
    throw new Error("The server returned an invalid or expired session. Please sign in again.");
  }
  clearTimeout(expiryTimer);
  session = { email: next.email, token: next.token, expires_at: next.expires_at };
  expiryTimer = setTimeout(clearSession, remaining);
  listeners.forEach(listener => listener());
}
