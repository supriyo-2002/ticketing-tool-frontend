

// import axios from "axios";
// import { tokenStorage } from "../utils/tokenStorage";

// const baseURL = import.meta.env.VITE_API_BASE_URL;

// if (!baseURL) {
//   console.error("VITE_API_BASE_URL is missing. Check your .env file.");
// }

// const axiosInstance = axios.create({
//   baseURL,
//   timeout: 15000,
//   headers: {
//     "Content-Type": "application/json",
//     Accept: "application/json",
//   },
// });

// axiosInstance.interceptors.request.use(
//   (config) => {
//     const token = tokenStorage.getAccessToken();

//     if (token) {
//       config.headers = config.headers || {};
//       config.headers.Authorization = `Bearer ${token}`;
//     }

//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// axiosInstance.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.code === "ECONNABORTED") {
//       console.error("API request timed out:", error.config?.url);
//     } else {
//       console.error(
//         "API Error:",
//         error.response?.status,
//         error.config?.url,
//         error.response?.data || error.message
//       );
//     }

//     return Promise.reject(error);
//   }
// );

// export default axiosInstance;

import axios from "axios";
import { tokenStorage } from "../utils/tokenStorage";

// Support either variable name and strip trailing slashes or a trailing "/api"
// so endpoints like "/api/auth/login" never become "/api/api/auth/login".
const rawBaseURL =
  import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || "";

const baseURL = rawBaseURL.replace(/\/+$/, "").replace(/\/api$/, "");

if (!baseURL) {
  console.error(
    "Missing API base URL. Define VITE_API_BASE_URL (or VITE_API_URL) in your .env file."
  );
}

const axiosInstance = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = tokenStorage.getAccessToken();

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === "ECONNABORTED") {
      console.error("API request timed out:", error.config?.url);
    } else {
      const fullUrl = `${error.config?.baseURL || ""}${error.config?.url || ""}`;
      console.error(
        "API Error:",
        error.response?.status,
        fullUrl,
        error.response?.data || error.message
      );
    }

    return Promise.reject(error);
  }
);

// Dedupe identical GETs that overlap or fire again within a short window
const inflightGets = new Map();
const recentGets = new Map();
const GET_CACHE_MS = 5000;

const getKey = (url, config = {}) => {
  const params = config.params ? JSON.stringify(config.params) : "";
  const token = tokenStorage.getAccessToken() || "";
  return `${token}|${url}?${params}`;
};

const originalGet = axiosInstance.get.bind(axiosInstance);

axiosInstance.get = (url, config = {}) => {
  const key = getKey(url, config);
  const now = Date.now();

  const cached = recentGets.get(key);
  if (cached && now - cached.at < GET_CACHE_MS) {
    return Promise.resolve(cached.response);
  }

  const existing = inflightGets.get(key);
  if (existing) {
    return existing;
  }

  const request = originalGet(url, config)
    .then((response) => {
      recentGets.set(key, { at: Date.now(), response });
      return response;
    })
    .finally(() => {
      if (inflightGets.get(key) === request) {
        inflightGets.delete(key);
      }
    });

  inflightGets.set(key, request);
  return request;
};

export const clearAxiosGetCache = () => {
  inflightGets.clear();
  recentGets.clear();
};

export default axiosInstance;