import axios from "axios";

export const TOKEN_KEY = "skillconnect_token";
export const USER_KEY = "skillconnect_user";
export const AUTH_EXPIRED_EVENT = "auth:expired";

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// Backend authMiddleware expects:  Authorization: Bearer <token>
api.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// The backend answers with { success: false, message } on every error.
function buildMessage(status, serverMessage, data) {
  // No HTTP response at all (backend down, offline, timeout)
  if (!status) {
    return "Cannot reach the server. Check your connection and make sure the backend is running.";
  }
  // 5xx without the backend's JSON body = the dev proxy could not reach Express
  if (status >= 500 && (!data || data.success === undefined)) {
    return "The server is not responding. Make sure the backend is running on port 5000.";
  }
  if (serverMessage) return serverMessage;
  switch (status) {
    case 400: return "Some of the information you entered is invalid.";
    case 401: return "Please sign in to continue.";
    case 403: return "You don't have permission to do that.";
    case 404: return "We couldn't find what you were looking for.";
    case 409: return "This conflicts with existing data.";
    default:  return "Something went wrong on the server. Please try again.";
  }
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;
    const serverMessage = typeof data?.message === "string" ? data.message : null;

    error.status = status || 0;
    error.userMessage = buildMessage(status, serverMessage, data);

    // authMiddleware: 401 = missing/badly formatted token,
    // 403 "Invalid or expired token" = bad JWT.
    // (Other 403s, e.g. "not the owner", are NOT session problems.)
    const url = error.config?.url || "";
    const hadToken = Boolean(error.config?.headers?.Authorization);
    const isAuthRoute = url.startsWith("/auth/");
    const sessionDead =
      status === 401 ||
      (status === 403 && serverMessage === "Invalid or expired token");

    if (sessionDead && hadToken && !isAuthRoute) {
      tokenStorage.clear();
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (error) =>
  error?.userMessage || "Something went wrong. Please try again.";

export default api;
