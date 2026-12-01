import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.js";
import productRoutes from "./routes/products.js";

export function createApp() {
  const app = express();
  const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);

  app.disable("x-powered-by");
  app.use(cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Origem nao permitida pela politica CORS."));
    },
  }));
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    const connected = mongoose.connection.readyState === 1;
    res.status(connected ? 200 : 503).json({
      status: connected ? "ok" : "unavailable",
      database: connected ? "connected" : "disconnected",
    });
  });
  app.use("/api/auth", authRoutes);
  app.use("/api/products", productRoutes);

  app.use((req, res) => res.status(404).json({ message: "Rota nao encontrada." }));
  app.use((error, _req, res, _next) => {
    if (error.message === "Origem nao permitida pela politica CORS.") {
      return res.status(403).json({ message: error.message });
    }
    if (error.type === "entity.parse.failed") {
      return res.status(400).json({ message: "JSON invalido." });
    }
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ message: "Dados invalidos." });
    }
    console.error(error);
    return res.status(500).json({ message: "Erro interno do servidor." });
  });

  return app;
}
