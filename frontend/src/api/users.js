import { api } from "./client";

export const getUsers = () => api("/users");
export const createUser = (user) => api("/users", { method: "POST", body: user });
export const updateUser = (id, changes) => api(`/users/${id}`, { method: "PATCH", body: changes });
export const deleteUser = (id) => api(`/users/${id}`, { method: "DELETE" });