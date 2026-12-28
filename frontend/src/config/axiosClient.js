import axios from "axios";
import { API_URL } from "./api";

export const STUDENT_TOKEN_KEY = "sp-student-token";

const studentApi = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

studentApi.interceptors.request.use((config) => {
  const token = localStorage.getItem(STUDENT_TOKEN_KEY);
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function saveStudentToken(token) {
  if (token) {
    localStorage.setItem(STUDENT_TOKEN_KEY, token);
  }
}

export function clearStudentToken() {
  localStorage.removeItem(STUDENT_TOKEN_KEY);
}

export default studentApi;
