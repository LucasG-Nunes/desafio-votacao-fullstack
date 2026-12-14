import axios from 'axios';
// import.meta.env.VITE_API_URL ||
export const api = axios.create({
  baseURL: 'http://localhost:8080/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});
