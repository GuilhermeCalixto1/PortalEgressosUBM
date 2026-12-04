import express from "express";
import cors from "cors";
import "dotenv/config";
import authRoutes from "./routes/auth";
import cursosRoutes from "./routes/cursos";
import estagiosRoutes from "./routes/estagios";
import forumRoutes from "./routes/forum";
import { sql } from "./db";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", async (_req, res) => {
  try {
    const result = await sql`SELECT version()`;
    res.json({ status: "ok", database: result[0].version });
  } catch (err) {
    res.status(500).json({ status: "error", details: String(err) });
  }
});

app.use(authRoutes);
app.use(cursosRoutes);
app.use(estagiosRoutes);
app.use(forumRoutes);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`API Portal de Egressos FAETERJ rodando em http://localhost:${PORT}`);
});