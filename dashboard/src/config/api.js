// Centralized API & Socket configuration for the Admin Console.
// Uses VITE_API_URL / VITE_SOCKET_URL when set; falls back to the deployed Render backend URL.
const DEFAULT_BACKEND_URL = "https://sillli-polytechnic.onrender.com";

const rawApiUrl = (import.meta.env.VITE_API_URL || DEFAULT_BACKEND_URL)
  .trim()
  .replace(/\/+$/, "");
const rawSocketUrl = (import.meta.env.VITE_SOCKET_URL || rawApiUrl)
  .trim()
  .replace(/\/+$/, "");

export const API_URL = rawApiUrl;
export const SOCKET_URL = rawSocketUrl;

/**
 * Resolves a media or PDF path stored in the database.
 * - Returns absolute URLs (e.g. Cloudinary secure_url) untouched.
 * - Prefixes legacy relative paths (e.g. /uploads/...) with API_URL.
 */
export function resolveMediaUrl(filePath) {
  if (!filePath) return "";
  const value = String(filePath).trim();
  if (/^https?:\/\//i.test(value)) return value;
  const normalized = value.startsWith("/") ? value : `/${value}`;
  return API_URL ? `${API_URL}${normalized}` : normalized;
}

export default API_URL;
