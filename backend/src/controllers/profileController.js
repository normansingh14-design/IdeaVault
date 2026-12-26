import { updateAvatar } from "../models/userModel.js";
import { removeAvatarFile } from "../utils/files.js";
import { AppError } from "../utils/AppError.js";

export function getProfile(req, res) {
  res.json({ user: req.user });
}

export async function changeAvatar(req, res) {
  const avatarUrl = `/uploads/avatars/${req.file.filename}`;
  let user;

  try {
    user = await updateAvatar(req.user.id, avatarUrl);
  } catch (error) {
    await removeAvatarFile(avatarUrl);
    throw error;
  }

  await removeAvatarFile(req.user.avatar_url);
  res.json({ message: "Profile picture updated", user });
}

export async function deleteAvatar(req, res) {
  if (req.user.role !== "admin") {
    throw new AppError("A profile picture is required. Upload a new one instead", 403);
  }

  const user = await updateAvatar(req.user.id, null);
  await removeAvatarFile(req.user.avatar_url);
  res.json({ message: "Profile picture removed", user });
}