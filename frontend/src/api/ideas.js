import { api } from "./client";

export async function getDashboard({ search = "", mine = false } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());
  if (mine) params.set("mine", "true");
  const query = params.toString();
  return api(`/ideas/dashboard${query ? `?${query}` : ""}`);
}

export function getIdea(id) {
  return api(`/ideas/${id}`);
}

export function createIdea(idea) {
  return api("/ideas", { method: "POST", body: idea });
}

export function updateIdea(id, idea) {
  return api(`/ideas/${id}`, { method: "PUT", body: idea });
}

export function deleteIdea(id) {
  return api(`/ideas/${id}`, { method: "DELETE" });
}
