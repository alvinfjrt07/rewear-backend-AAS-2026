
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";

dotenv.config();

const ca = process.env.DB_CA_CERT_BASE64
  ? Buffer.from(process.env.DB_CA_CERT_BASE64, "base64").toString("utf8")
  : fs.readFileSync(
      path.resolve(process.cwd(), "ca.pem"),
      "utf8"
    );

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT) || 3306,

  ssl: {
    ca,
    rejectUnauthorized: true,
  },

  waitForConnections: true,
  connectionLimit: 10,
});

export default db;
