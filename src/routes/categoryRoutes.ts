
import { Router } from "express";

import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController";

import { verifyToken } from "../middleware/authMiddleware";

const router = Router();

// READ: Semua akun bisa melihat kategori
router.get("/", getCategories);

// CREATE: Admin
router.post("/", verifyToken, createCategory);

// UPDATE: Admin
router.put("/:id", verifyToken, updateCategory);

// DELETE: Admin
router.delete("/:id", verifyToken, deleteCategory);

export default router;
