import config from "./config";
import { clearSession, getSession } from "./session";

export class AdminError extends Error {
  constructor(message: string, readonly status: number, readonly data?: unknown) {
    super(message);
  }
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "The request failed. Please try again later.";
}

// Login and protected routes have separate request limits.
const retryAt = { login: 0, protected: 0 };

function rateLimitError(until: number) {
  const seconds = Math.ceil((until - Date.now()) / 1000);
  return new AdminError(seconds > 0
    ? `Too many requests. Try again in ${seconds} seconds.`
    : "Too many requests. Please try again later.", 429);
}

export async function adminRequest<T>(
  path: string,
  method: "GET" | "POST",
  body?: object,
  signal?: AbortSignal,
): Promise<T> {
  const isLogin = path === "/login";
  const session = isLogin ? null : getSession();
  if (!isLogin && !session) {
    clearSession();
    throw new AdminError("Please sign in again.", 401);
  }

  // Authenticated logout must still revoke the token during a protected request cooldown.
  const group = path === "/logout" ? null : isLogin ? "login" : "protected";
  if (group && retryAt[group] > Date.now()) throw rateLimitError(retryAt[group]);

  const headers = new Headers({ "Content-Type": "application/json" });
  if (session) headers.set("Authorization", `Bearer ${session.token}`);

  const timeout = AbortSignal.timeout(30000);
  let response: Response | undefined;
  let payload: { message?: string; data?: T };
  try {
    response = await fetch(config.API_URL + path, {
      method, headers, cache: "no-store",
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (response.status === 401 && session && session === getSession()) clearSession();
    if (response.status === 429 && group) {
      const seconds = Number(response.headers.get("Retry-After"));
      if (Number.isFinite(seconds) && seconds > 0) retryAt[group] = Date.now() + seconds * 1000;
      throw rateLimitError(retryAt[group]);
    }
    payload = await response.json();
  } catch (error) {
    if (signal?.aborted || error instanceof AdminError) throw error;
    if (response?.status === 401) throw new AdminError("Invalid credentials.", 401);
    const reason = timeout.aborted ? "Request timed out." : response
      ? "The API returned an unreadable response." : "Unable to reach the API.";
    throw new AdminError(reason, response?.status ?? 0);
  }

  if (!response.ok) {
    const fallback = isLogin && response.status === 401 ? "Invalid credentials." : "Admin request failed.";
    throw new AdminError(payload?.message || fallback, response.status, payload?.data);
  }
  if (!payload?.data || typeof payload.data !== "object") {
    throw new AdminError("The API response is missing data.", response.status);
  }
  return payload.data;
}
