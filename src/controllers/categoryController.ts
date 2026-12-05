
import { Request, Response } from "express";
import db from "../config/db";

// Mengambil semua kategori
export const getCategories = async (
  req: Request,
  res: Response
) => {
  try {
    const [rows] = await db.execute(
      "SELECT * FROM categories ORDER BY id ASC"
    );

    return res.status(200).json(rows);
  } catch (error) {
    return res.status(500).json({
      message: "Gagal mengambil kategori",
    });
  }
};

// Menambahkan kategori (Admin)
export const createCategory = async (
  req: Request,
  res: Response
) => {
  try {
    if ((req as any).user?.role !== "admin") {
      return res.status(403).json({
        message: "Hanya admin yang boleh menambahkan kategori",
      });
    }

    const { nama_kategori } = req.body;

    if (!nama_kategori || !nama_kategori.trim()) {
      return res.status(400).json({
        message: "Nama kategori wajib diisi",
      });
    }

    const [result]: any = await db.execute(
      "INSERT INTO categories (nama_kategori) VALUES (?)",
      [nama_kategori.trim()]
    );

    return res.status(201).json({
      message: "Kategori berhasil ditambahkan",
      id: result.insertId,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Gagal menambahkan kategori",
    });
  }
};

// Mengedit kategori (Admin)
export const updateCategory = async (
  req: Request,
  res: Response
) => {
  try {
    if ((req as any).user?.role !== "admin") {
      return res.status(403).json({
        message: "Hanya admin yang boleh mengedit kategori",
      });
    }

    const id = Number(req.params.id);
    const { nama_kategori } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "ID kategori tidak valid",
      });
    }

    if (!nama_kategori || !nama_kategori.trim()) {
      return res.status(400).json({
        message: "Nama kategori wajib diisi",
      });
    }

    const [result]: any = await db.execute(
      "UPDATE categories SET nama_kategori = ? WHERE id = ?",
      [nama_kategori.trim(), id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Kategori tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Kategori berhasil diperbarui",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Gagal mengedit kategori",
    });
  }
};

// Menghapus kategori (Admin)
export const deleteCategory = async (
  req: Request,
  res: Response
) => {
  try {
    if ((req as any).user?.role !== "admin") {
      return res.status(403).json({
        message: "Hanya admin yang boleh menghapus kategori",
      });
    }

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "ID kategori tidak valid",
      });
    }

    const [result]: any = await db.execute(
      "DELETE FROM categories WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Kategori tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Kategori berhasil dihapus",
    });
  } catch (error: any) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        message: "Kategori tidak bisa dihapus karena masih digunakan produk",
      });
    }

    return res.status(500).json({
      message: "Gagal menghapus kategori",
    });
  }
};
