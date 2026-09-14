import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";

import axiosInstance from "./axios";
import { API_BASE_URL } from "../../../apiConfig";
import { clearAuth, setAccessToken } from "@/slices/authSlice";
import type { AppStore } from "@/store/store";

export const setupAxiosInterceptors = (store: AppStore) => {
  axiosInstance.interceptors.request.use((config) => {
    const token = store.getState().auth.accessToken;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  });

  let isRefreshing = false;

  let failedQueue: {
    resolve: (token: string) => void;
    reject: (error: unknown) => void;
  }[] = [];

  const processQueue = (error: unknown, token: string | null = null) => {
    failedQueue.forEach((promise) => {
      if (error) {
        promise.reject(error);
      } else {
        promise.resolve(token as string);
      }
    });

    failedQueue = [];
  };

  axiosInstance.interceptors.response.use(
    (response) => response,

    async (error: AxiosError) => {
      const originalRequest = error.config as InternalAxiosRequestConfig & {
        _retry?: boolean;
      };

      const isAuthRequest =
        originalRequest.url?.includes("/auth/login") ||
        originalRequest.url?.includes("/auth/refresh") ||
        originalRequest.url?.includes("/auth/logout");

      if (
        error.response?.status !== 401 ||
        originalRequest._retry ||
        isAuthRequest
      ) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;

              resolve(axiosInstance(originalRequest));
            },
            reject,
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { data } = await axios.post(
          `${API_BASE_URL}/auth/refresh`,
          {},
          {
            withCredentials: true,
          }
        );

        const newAccessToken = data.data.accessToken;

        store.dispatch(setAccessToken(newAccessToken));

        processQueue(null, newAccessToken);

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        return axiosInstance(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);

        store.dispatch(clearAuth());

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }
  );
};
