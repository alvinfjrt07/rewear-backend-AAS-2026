
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import db from "./config/db";
import authRoutes from "./routes/authRoutes";
import productRoutes from "./routes/productRoutes";
import categoryRoutes from "./routes/categoryRoutes";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "API ReWear berhasil berjalan!",
  });
});

app.get("/test-db", async (req, res) => {
  try {
    await db.query("SELECT 1");

    res.json({
      message: "Database MySQL berhasil terhubung!",
    });
  } catch (error) {
    console.error("Database Error:", error);

    res.status(500).json({
      message: "Koneksi database gagal.",
    });
  }
});

if (process.env.NODE_ENV !== "production") {
  const PORT = Number(process.env.PORT) || 5000;

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server berjalan di http://0.0.0.0:${PORT}`);
  });
}

export default app;
