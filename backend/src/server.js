import "dotenv/config";
import mongoose from "mongoose";
import { createApp } from "./app.js";

const { MONGODB_URI, JWT_SECRET } = process.env;
if (!MONGODB_URI) throw new Error("MONGODB_URI precisa estar configurada.");
if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET precisa ter pelo menos 32 caracteres.");
}

await mongoose.connect(MONGODB_URI);
console.log("Conectado ao MongoDB.");

const port = Number(process.env.PORT) || 3000;
const server = createApp().listen(port, "0.0.0.0", () => {
  console.log(`API ativa na porta ${port}.`);
});

async function shutdown(signal) {
  console.log(`${signal} recebido; encerrando servidor.`);
  server.close(async () => {
    await mongoose.disconnect();
    process.exit(0);
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
