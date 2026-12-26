import { Router } from "express";
import {
  createIdea,
  getDashboard,
  getIdeaById,
} from "../controllers/ideaController.js";

const router = Router();

router.get("/dashboard", getDashboard);
router.get("/:id", getIdeaById);
router.post("/", createIdea);

export default router;
