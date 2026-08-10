export type ThemeMode = "dark" | "light";

export interface AuthUser {
  _id?: string;
  name: string;
  email: string;
  role: string;
  permissions?: string[];
  password?: string;
}

export interface LoginSession {
  user: AuthUser;
  accessToken?: string;
  refreshToken?: string;
}

export interface ApiSuccessResponse<T> {
  success: boolean;
  msg: string;
  data: T;
}
