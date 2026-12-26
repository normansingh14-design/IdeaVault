import { Router } from "express";
import {
  changeAvatar,
  deleteAvatar,
  getProfile,
} from "../controllers/profileController.js";
import { uploadAvatar } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";

const router = Router();

router.get("/", getProfile);
router.put("/avatar", uploadAvatar, checkFileSignature, changeAvatar);
router.delete("/avatar", deleteAvatar);

export default router;