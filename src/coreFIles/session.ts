import Cookies from "js-cookie";
import type { LoginSession } from "../types/auth";

export const SESSION_COOKIE_KEY = "LoveTypes";

export const getSession = (): LoginSession | null => {
  const sessionCookie = Cookies.get(SESSION_COOKIE_KEY);

  if (!sessionCookie) {
    return null;
  }

  try {
    return JSON.parse(sessionCookie) as LoginSession;
  } catch {
    Cookies.remove(SESSION_COOKIE_KEY);
    return null;
  }
};

export const setSession = (session: LoginSession): void => {
  Cookies.set(SESSION_COOKIE_KEY, JSON.stringify(session), { expires: 1 });
};

export const clearSession = (): void => {
  Cookies.remove(SESSION_COOKIE_KEY);
};

export const hasSession = (): boolean => getSession() !== null;
