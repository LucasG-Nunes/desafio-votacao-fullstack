import axios from "axios";

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8080";

export const api = axios.create({
  baseURL: `${apiUrl}/api/v1`,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});
