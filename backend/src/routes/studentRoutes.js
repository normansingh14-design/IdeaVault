import { Router } from "express";
import {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
} from "../controllers/studentControllers.js";
import { authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getStudents);
router.get("/:id", getStudentById);

router.post("/", authorize("admin"), createStudent);
router.put("/:id", authorize("admin"), updateStudent);

router.delete("/:id", authorize("admin"), deleteStudent);

export default router;
