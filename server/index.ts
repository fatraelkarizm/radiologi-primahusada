import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path"; // Tambahkan ini
import apiRoutes from "./routes/api"; // Impor rute baru

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Buat folder 'uploads' bisa diakses secara publik
  const __dirname = path.resolve();
  app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));


  // Gunakan rute API dari file api.ts
  app.use("/api", apiRoutes);

  return app;
}