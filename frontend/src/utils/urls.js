const SERVER_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/api\/?$/, "");

export function fileUrl(path) {
  return path ? `${SERVER_URL}${path}` : "";
}