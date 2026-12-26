import { open, unlink } from "node:fs/promises";
import { AppError } from "../utils/AppError.js";

const CHECKS = {
  "image/jpeg": (b) => b.subarray(0, 3).toString("hex") === "ffd8ff",
  "image/png": (b) => b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a",
  "image/webp": (b) =>
    b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP",
};

export async function checkFileSignature(req, res, next) {
  if (!req.file) {
    throw new AppError("Please choose an image", 400);
  }

  const header = Buffer.alloc(12);
  const handle = await open(req.file.path, "r");
  try {
    await handle.read(header, 0, 12, 0);
  } finally {
    await handle.close();
  }

  if (!CHECKS[req.file.mimetype](header)) {
    await unlink(req.file.path);
    throw new AppError("The file is not a valid image", 400);
  }

  next();
}