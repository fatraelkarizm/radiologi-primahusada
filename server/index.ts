import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import apiRoutes from "./routes/api";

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

// Tambahkan ini untuk menjalankan server secara langsung
if (process.env.NODE_ENV !== 'test') {
    const app = createServer();
    const port = process.env.PORT || 3000;
    app.listen(port, () => {
        console.log(`🚀 Server API berjalan di http://localhost:${port}`);
    });
}