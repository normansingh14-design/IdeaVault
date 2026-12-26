import { Router } from "express";
import { AppError } from "../utils/AppError.js";
import {
  createIdea,
  getDashboard,
  getIdeaById,
} from "../controllers/ideaController.js";

const router = Router();

function requireAvatar(req, res, next) {
  if (req.user.role !== "admin" && !req.user.avatar_url) {
    throw new AppError("Upload a profile picture first", 403);
  }
  next();
}

router.get("/dashboard", getDashboard);
router.get("/:id", getIdeaById);
router.post("/", requireAvatar, createIdea);

export default router;
