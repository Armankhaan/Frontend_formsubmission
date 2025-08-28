import axios from "axios";

export const api = axios.create({
  baseURL: "https://we-creatives.com/api",
  withCredentials: false,
});

// attach token from localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// simple helpers
export const setAuth = (token: string, user: any) => {
  localStorage.setItem("token", token);
  localStorage.setItem("customer", JSON.stringify(user));
};
export const clearAuth = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("customer");
};
