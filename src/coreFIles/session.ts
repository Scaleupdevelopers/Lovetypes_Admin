import Cookies from "js-cookie";
import type { LoginSession } from "../types/auth";

export const SESSION_COOKIE_KEY = "LoveTypes";
export const SESSION_STORAGE_KEY = "LoveTypes";

type LegacyLoginSession = LoginSession & {
  user?: LoginSession["user"] & {
    name?: string;
  };
};

const isValidSession = (session: LoginSession | null): session is LoginSession =>
  Boolean(
    session?.user?._id &&
    session.user.username &&
    session.user.email &&
    session.accessToken
  );

const clearBrowserStorage = (): void => {
  Cookies.remove(SESSION_COOKIE_KEY);
  localStorage.removeItem(SESSION_STORAGE_KEY);
  sessionStorage.removeItem(SESSION_STORAGE_KEY);
};

export const getSession = (): LoginSession | null => {
  const sessionCookie = Cookies.get(SESSION_COOKIE_KEY);

  if (!sessionCookie) {
    return null;
  }

  try {
    const parsedSession = JSON.parse(sessionCookie) as LegacyLoginSession;

    if (!parsedSession?.user?.email) {
      clearBrowserStorage();
      return null;
    }

    const normalizedSession: LoginSession = {
      ...parsedSession,
      user: {
        ...parsedSession.user,
        username: parsedSession.user.username || parsedSession.user.name || parsedSession.user.email,
        email: parsedSession.user.email,
      },
    } as LoginSession;

    if (!isValidSession(normalizedSession)) {
      clearBrowserStorage();
      return null;
    }

    return normalizedSession;
  } catch {
    clearBrowserStorage();
    return null;
  }
};

export const setSession = (session: LoginSession): void => {
  Cookies.set(SESSION_COOKIE_KEY, JSON.stringify(session), { expires: 1 });
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
};

export const clearSession = (): void => {
  clearBrowserStorage();
};

export const hasSession = (): boolean => getSession() !== null;
