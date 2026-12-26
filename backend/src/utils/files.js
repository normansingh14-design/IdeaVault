import { unlink } from "node:fs/promises";
import path from "node:path";
import { AVATARS_DIR } from "../config/paths.js";

export async function removeAvatarFile(avatarUrl) {
  if (!avatarUrl) return;

  try {
    await unlink(path.join(AVATARS_DIR, path.basename(avatarUrl)));
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Could not delete file:", error.message);
    }
  }
}