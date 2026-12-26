import bcrypt from "bcryptjs";
import * as User from "../models/userModel.js";
import { AppError } from "../utils/AppError.js";
import { removeAvatarFile } from "../utils/files.js";
import { validateRegister } from "../utils/validator.js";

const ROLES = ["admin", "teacher", "student"];

async function findOtherUser(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid user id", 400);
  }
  if (id === req.userId) {
    throw new AppError("You cannot change or delete your own account here", 400);
  }
  const user = await User.findById(id);
  if (!user) {
    throw new AppError("User not found", 404);
  }
  return user;
}

export async function getUsers(req, res) {
  res.json(await User.findAllUsers());
}

export async function createUser(req, res) {
  const error = validateRegister(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const email = req.body.email.trim().toLowerCase();
  if (await User.findByEmail(email)) {
    throw new AppError("Email already registered", 409);
  }
  const hash = await bcrypt.hash(req.body.password, 10);
  const user = await User.createUser(req.body.name.trim(), email, hash);
  res.status(201).json(user);
}

export async function updateUser(req, res) {
  const user = await findOtherUser(req);
  const name = req.body?.name ?? user.name;
  const role = req.body?.role ?? user.role;
  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 100) {
    throw new AppError("Name must be between 2 and 100 characters", 400);
  }
  if (!ROLES.includes(role)) {
    throw new AppError("Choose a valid role", 400);
  }
  res.json(await User.updateUser(user.id, name.trim(), role));
}

export async function deleteUser(req, res) {
  const user = await findOtherUser(req);
  await User.deleteUser(user.id);
  await removeAvatarFile(user.avatar_url);
  res.json({ message: "User deleted" });
}