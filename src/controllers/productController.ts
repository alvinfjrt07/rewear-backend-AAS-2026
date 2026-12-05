
import { Request, Response } from "express";
import db from "../config/db";
import cloudinary from "../config/cloudinary";
import { Readable } from "stream";

// CREATE: Menambahkan produk
export const createProduct = async (req: Request, res: Response) => {
  try {
    const {
      nama,
      category_id,
      harga,
      stok,
      deskripsi,
      gambar,
    } = req.body;

    const user = (req as any).user;
    const userId = user.id;

    if (!nama || !category_id || harga == null || stok == null) {
      return res.status(400).json({
        message: "Data produk wajib diisi",
      });
    }

    const [categories]: any = await db.execute(
      "SELECT * FROM categories WHERE id = ?",
      [category_id]
    );

    if (categories.length === 0) {
      return res.status(404).json({
        message: "Kategori tidak ditemukan",
      });
    }

    const kategori = categories[0].nama_kategori;

    await db.execute(
      `INSERT INTO products
      (user_id, category_id, nama, kategori, harga, stok, deskripsi, gambar)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        category_id,
        nama,
        kategori,
        harga,
        stok,
        deskripsi || null,
        gambar || null,
      ]
    );

    return res.status(201).json({
      message: "Produk berhasil ditambahkan",
    });

  } catch (error) {
    console.error("ERROR CREATE:", error);

    return res.status(500).json({
      message: "Gagal menambahkan produk",
    });
  }
};


// READ: Menampilkan semua produk
export const getProducts = async (req: Request, res: Response) => {
  try {
    const [products] = await db.execute(
      `SELECT
        p.*,
        c.nama_kategori,
        u.username AS dibuat_oleh
      FROM products p
      JOIN categories c ON p.category_id = c.id
      JOIN users u ON p.user_id = u.id
      ORDER BY p.id DESC`
    );

    return res.json(products);

  } catch (error) {
    console.error("ERROR READ:", error);

    return res.status(500).json({
      message: "Gagal mengambil data produk",
    });
  }
};


// UPDATE: Mengubah data produk
export const updateProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const {
      nama,
      category_id,
      kategori,
      harga,
      stok,
      deskripsi,
      gambar,
    } = req.body;

    const user = (req as any).user;
    const userId = user.id;
    const role = user.role;

    if (
      !nama ||
      (!category_id && !kategori) ||
      harga == null ||
      stok == null
    ) {
      return res.status(400).json({
        message: "Data produk wajib diisi",
      });
    }

    // Mencari kategori berdasarkan ID atau nama
    let categories: any;

    if (category_id) {
      const [rows]: any = await db.execute(
        "SELECT * FROM categories WHERE id = ?",
        [category_id]
      );

      categories = rows;
    } else {
      const [rows]: any = await db.execute(
        "SELECT * FROM categories WHERE nama_kategori = ?",
        [kategori]
      );

      categories = rows;
    }

    if (categories.length === 0) {
      return res.status(404).json({
        message: "Kategori tidak ditemukan",
      });
    }

    const categoryId = categories[0].id;
    const namaKategori = categories[0].nama_kategori;

    // Menyimpan data produk
    let query = `
      UPDATE products
      SET nama = ?,
          category_id = ?,
          kategori = ?,
          harga = ?,
          stok = ?,
          deskripsi = ?,
          gambar = ?
      WHERE id = ?
    `;

    let values: any[] = [
      nama,
      categoryId,
      namaKategori,
      harga,
      stok,
      deskripsi || null,
      gambar || null,
      id,
    ];

    // Karyawan hanya boleh mengubah produk miliknya
    if (role !== "admin") {
      query += " AND user_id = ?";
      values.push(userId);
    }

    const [result]: any = await db.execute(query, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Produk tidak ditemukan atau tidak memiliki akses",
      });
    }

    return res.json({
      message: "Produk berhasil diperbarui",
    });

  } catch (error) {
    console.error("ERROR UPDATE:", error);

    return res.status(500).json({
      message: "Gagal memperbarui produk",
    });
  }
};


// DELETE: Menghapus produk
export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const user = (req as any).user;
    const userId = user.id;
    const role = user.role;

    let query = "DELETE FROM products WHERE id = ?";
    let values: any[] = [id];

    if (role !== "admin") {
      query += " AND user_id = ?";
      values.push(userId);
    }

    const [result]: any = await db.execute(query, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Produk tidak ditemukan atau tidak memiliki akses",
      });
    }

    return res.json({
      message: "Produk berhasil dihapus",
    });

  } catch (error) {
    console.error("ERROR DELETE:", error);

    return res.status(500).json({
      message: "Gagal menghapus produk",
    });
  }
};


// UPLOAD: Mengunggah gambar produk
export const uploadProductImage = async (
  req: Request,
  res: Response
) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Gambar produk wajib dipilih",
      });
    }

    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "rewear/products",
        resource_type: "image",
      },
      (error, result) => {
        if (error || !result) {
          console.error("ERROR CLOUDINARY:", error);

          return res.status(500).json({
            message: "Gagal mengunggah gambar",
          });
        }

        return res.json({
          message: "Gambar berhasil diunggah",
          gambar: result.secure_url,
        });
      }
    );

    Readable.from(req.file.buffer).pipe(stream);

  } catch (error) {
    console.error("ERROR UPLOAD:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan saat upload gambar",
    });
  }
};
