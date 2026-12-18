export type ThemeMode = "dark" | "light";

export interface Credentials {
  email: string;
  password: string;
}

export interface LoginSession {
  email: string;
  token: string;
  expires_at: string;
}
