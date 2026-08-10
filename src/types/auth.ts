export type ThemeMode = "dark" | "light";

export interface AuthUser {
  _id?: string;
  email: string;
  username: string;
  password?: string;
}

export interface LoginSession {
  user: AuthUser;
  accessToken?: string;
  refreshToken?: string;
}

export interface ApiSuccessResponse<T> {
  success: boolean;
  msg?: string;
  message?: string;
  data: T;
}

export interface AdminAuthResponse {
  _id?: string;
  username?: string;
  email: string;
  accessToken?: string;
  refreshToken?: string;
}
