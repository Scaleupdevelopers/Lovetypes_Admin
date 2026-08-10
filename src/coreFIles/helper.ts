import axios, { type AxiosRequestConfig, type AxiosResponse } from 'axios';
import config from './config';
import { buildPath } from './config';
import { clearSession, getSession, setSession } from './session';
const serverPath = config.API_URL;
const refreshTokenPath = "admin/refresh-token";

const redirectToLogin = (): void => {
    clearSession();
    window.location.href = buildPath("login");
};

const refreshAdminSession = async (): Promise<string | null> => {
    const stored = getSession();

    if (!stored?.refreshToken) {
        redirectToLogin();
        return null;
    }

    try {
        const refreshRes = await axios.post(`${serverPath}/${refreshTokenPath}`, {
            refreshToken: stored.refreshToken,
        });

        const newAccessToken = refreshRes.data?.data?.accessToken;
        const newRefreshToken = refreshRes.data?.data?.refreshToken;

        if (!newAccessToken || !newRefreshToken) {
            redirectToLogin();
            return null;
        }

        setSession({
            ...stored,
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
        });

        return newAccessToken;
    } catch {
        redirectToLogin();
        return null;
    }
};

const buildAuthHeaders = (contentType?: string): Record<string, string> => {
    const tokenData = getSession();
    const headers: Record<string, string> = {
        Authorization: tokenData?.accessToken ? `Bearer ${tokenData.accessToken}` : "",
    };

    if (contentType) {
        headers["Content-Type"] = contentType;
    }

    return headers;
};

const executeRequest = async <T = unknown>(
    path: string,
    data: T | undefined,
    method: string,
    isFormData = false,
): Promise<AxiosResponse> => {
    const axiosOptions: AxiosRequestConfig = {
        method,
        url: `${serverPath}/${path}`,
        headers: isFormData ? buildAuthHeaders() : buildAuthHeaders("application/json"),
    };

    if (method === "GET") {
        axiosOptions.params = data;
    } else {
        axiosOptions.data = data;
    }

    return axios(axiosOptions);
};

const requestWithRefresh = async <T = unknown>(
    path: string,
    data: T | undefined,
    method: string,
    isFormData = false,
    hasRetried = false,
): Promise<AxiosResponse> => {
    try {
        return await executeRequest(path, data, method, isFormData);
    } catch (error: any) {
        const isUnauthorized = error?.response?.status === 401;
        const isRefreshRequest = path === refreshTokenPath;

        if (!isUnauthorized || hasRetried || isRefreshRequest) {
            throw error;
        }

        const refreshedAccessToken = await refreshAdminSession();

        if (!refreshedAccessToken) {
            throw error;
        }

        return requestWithRefresh(path, data, method, isFormData, true);
    }
};

export const request = async <T = unknown>(path: string, data?: T, method: string): Promise<AxiosResponse> =>
    requestWithRefresh(path, data, method);


export const requestFormData = async <T extends Record<string, string | Blob>>(path: string, data: T, method: string) => {
    const form_data = new FormData();
    for (const key in data) {
        form_data.append(key, data[key]);
    }

    return requestWithRefresh(path, form_data, method, true);
};

export const postRequest = async <T = unknown>(path: string, data?: T) => await request(path, data, 'POST');
export const PatchRequest = async <T = unknown>(path: string, data?: T) => await request(path, data, 'PATCH');
export const deleteRequest = async <T = unknown>(path: string, data?: T) => await request(path, data, 'DELETE');
export const getRequest = async <T = unknown>(path: string, data?: T) => await request(path, data, 'GET');
