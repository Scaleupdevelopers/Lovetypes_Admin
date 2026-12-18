import { adminRequest } from "../coreFIles/helper";
import type { Credentials, LoginSession } from "../types/auth";
import type {
  DashboardCounts, DeliveryCounts, ListQuery, NotificationRequest, UserPage, UserProfile,
} from "../types/admin";

//------------------|| USER AUTH ||------------------//

function credentials({ email, password }: Credentials) {
  return { email: email.trim().toLowerCase(), password };
}

export const adminLogin = (values: Credentials) =>
  adminRequest<LoginSession>("/login", "POST", credentials(values));

export const createAdmin = (values: Credentials) =>
  adminRequest<{ email: string }>("/accounts", "POST", credentials(values));

export const logout = () => adminRequest("/logout", "POST");

export const getDashboard = (signal?: AbortSignal) =>
  adminRequest<DashboardCounts>("/dashboard", "GET", undefined, signal);

export function getUsers(query: ListQuery, reported: boolean, signal?: AbortSignal) {
  const params = new URLSearchParams({
    ...query, page: String(query.page), limit: String(query.limit),
  });
  return adminRequest<UserPage>(`/${reported ? "reported-users" : "users"}?${params}`, "GET", undefined, signal);
}

export const getUser = (id: string, signal?: AbortSignal) =>
  adminRequest<UserProfile>(`/user/${encodeURIComponent(id)}`, "GET", undefined, signal);

export const suspendUser = (id: string) =>
  adminRequest<{ user_id: string; status: "banned" }>(`/reported-users/${encodeURIComponent(id)}/suspend`, "POST");

export const sendNotification = (request: NotificationRequest) =>
  adminRequest<DeliveryCounts>("/notifications", "POST", request);
