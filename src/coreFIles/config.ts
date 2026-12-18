interface AppConfig {
  baseUrl: string;
  API_URL: string;
}

const normalizeBasePath = (value = "/"): string => {
  if (!value || value === "/") return "/";
  const trimmed = value.replace(/^\/+|\/+$/g, "");
  return trimmed ? `/${trimmed}/` : "/";
};

export const adminBaseUrl = (origin = ""): string => {
  const base = origin.trim().replace(/\/+$/, "").replace(/\/api(?:\/admin)?$/, "");
  return `${base}/api/admin`;
};

const config: AppConfig = {
  baseUrl: normalizeBasePath("/"),
  API_URL: adminBaseUrl(import.meta.env.VITE_API_URL),
};

export const buildPath = (path = ""): string => {
  const cleanPath = path.replace(/^\/+|\/+$/g, "");
  if (!cleanPath) return config.baseUrl;
  return `${config.baseUrl}${cleanPath}`.replace(/\/+/g, "/");
};

export default config;
