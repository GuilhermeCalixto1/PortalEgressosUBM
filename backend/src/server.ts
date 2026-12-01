import express from "express";
import cors from "cors";
import "dotenv/config";
import authRoutes from "./routes/auth";
import modulosRoutes from "./routes/modulos";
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
app.use(modulosRoutes);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`);
});
