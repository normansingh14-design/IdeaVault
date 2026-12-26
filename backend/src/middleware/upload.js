import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import multer from "multer";
import { AVATARS_DIR } from "../config/paths.js";
import { AppError } from "../utils/AppError.js";

mkdirSync(AVATARS_DIR, { recursive: true });

const EXTENSIONS = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: AVATARS_DIR,
  filename: (req, file, done) => {
    done(null, `${randomUUID()}${EXTENSIONS[file.mimetype]}`);
  },
});

const avatarUpload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, done) => {
    if (!Object.hasOwn(EXTENSIONS, file.mimetype)) {
      return done(new AppError("Only JPG, PNG or WEBP images are allowed", 400));
    }
    done(null, true);
  },
}).single("avatar");

export function uploadAvatar(req, res, next) {
  avatarUpload(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      const message =
        error.code === "LIMIT_FILE_SIZE"
          ? "Image must be 2 MB or smaller"
          : "Send one image in the avatar field";
      return next(new AppError(message, 400));
    }
    next(error);
  });
}