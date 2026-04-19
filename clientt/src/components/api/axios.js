import axios from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api";

const API = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");

  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }

  return req;
});

API.interceptors.response.use(
  (res) => res,
  (error) => {
    if (!error.response || error.code === "ERR_NETWORK") {
      error.friendlyMessage = `Cannot reach the backend API at ${API_BASE_URL}. Start the backend from the backend folder with: node server.js`;
    }

    return Promise.reject(error);
  }
);

export default API;
