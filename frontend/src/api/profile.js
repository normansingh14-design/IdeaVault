import { api } from "./client";

export function uploadAvatar(file) {
  const data = new FormData();
  data.append("avatar", file);
  return api("/profile/avatar", { method: "PUT", body: data });
}

export function removeAvatar() {
  return api("/profile/avatar", { method: "DELETE" });
}