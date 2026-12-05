import { Router } from "express";
import {
  createProduct,
  getProducts,
  updateProduct,
  deleteProduct,
} from "../controllers/productController";

import { verifyToken } from "../middleware/authMiddleware";
import { uploadProductImage } from "../controllers/productController";
import upload from "../middleware/uploadMiddleware";

const router = Router();

// READ
router.get("/", getProducts);

// CREATE
router.post("/", verifyToken, createProduct);

// UPDATE
router.put("/:id", verifyToken, updateProduct);

// DELETE
router.delete("/:id", verifyToken, deleteProduct);

router.post(
  "/upload-image",
  verifyToken,
  upload.single("gambar"),
  uploadProductImage
);

export default router;