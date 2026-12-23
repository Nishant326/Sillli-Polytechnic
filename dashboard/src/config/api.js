// Centralized API & Socket configuration for the Admin Console.
// Configure VITE_API_URL and VITE_SOCKET_URL in .env / Vercel environment variables.
const rawApiUrl = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
const rawSocketUrl = (import.meta.env.VITE_SOCKET_URL || "").trim().replace(/\/+$/, "");

export const API_URL = rawApiUrl;
export const SOCKET_URL = rawSocketUrl || rawApiUrl;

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
