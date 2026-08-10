import axios, { type AxiosRequestConfig, type AxiosResponse } from 'axios';
import config from './config';
import { buildPath } from './config';
import { clearSession, getSession, setSession } from './session';
const serverPath = config.API_URL;


export const request = async <T = unknown>(path: string, data?: T, method: string): Promise<AxiosResponse> => {
    try {
        const tokenData = getSession();

        const axiosOptions: AxiosRequestConfig = {
            method,
            url: `${serverPath}/${path}`,
            headers: {
                "Content-Type": "application/json",
                Authorization: tokenData ? `Bearer ${tokenData.accessToken}` : "",
            },
        };

        if (method === "GET") {
            axiosOptions.params = data;
        } else {
            axiosOptions.data = data;
        }

        const response = await axios(axiosOptions);
        return response;
    } catch (error) {
        if (error?.response && error.response.status === 401) {
            console.log("Access token expired, refreshing...");

            const stored = getSession();

            if (!stored?.refreshToken) {
                clearSession();
                window.location.href = buildPath("login");
                return;
            }

            try {
                const refreshRes = await axios.post(`${serverPath}/auth/refresh-token`, {
                    refreshToken: stored.refreshToken,
                });

                const newData = {
                    ...stored,
                    accessToken: refreshRes.data.accessToken,
                    refreshToken: refreshRes.data.refreshToken,
                };
                setSession(newData);

                return request(path, data, method);

            } catch (refreshErr) {
                clearSession();
                window.location.href = buildPath("login");
                return;
            }
        }

        throw error;
    }
};


export const requestFormData = <T extends Record<string, string | Blob>>(path: string, data: T, method: string) => {
    const loginData = getSession();
    const form_data = new FormData();
    for (const key in data) {
        form_data.append(key, data[key]);
    }
    
    const options: AxiosRequestConfig = {
        method: method,
        url: `${serverPath}/${path}`,
        data: form_data,
        headers: {
            Authorization: loginData ? `Bearer ${loginData?.accessToken}` : ''
        },
    };
    
    const res = axios(options);
    res.then(() => {});
    return res;
};

export const postRequest = async <T = unknown>(path: string, data?: T) => await request(path, data, 'POST');
export const PatchRequest = async <T = unknown>(path: string, data?: T) => await request(path, data, 'PATCH');
export const deleteRequest = async <T = unknown>(path: string, data?: T) => await request(path, data, 'DELETE');
export const getRequest = async <T = unknown>(path: string, data?: T) => await request(path, data, 'GET');
