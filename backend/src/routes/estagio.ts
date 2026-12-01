import { Router, Response } from "express";
import { sql } from "../db";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();

// Listar vagas e estágios
router.get("/estagios", requireAuth, async (_req: AuthRequest, res: Response) => {
  try {
    const estagios = await sql`
      SELECT
        e.id,
        e.titulo,
        e.empresa,
        e.local_ou_modelo,
        e.descricao,
        e.requisitos,
        e.criado_em,
        u.nome AS autor_nome
      FROM estagios e
      LEFT JOIN usuarios u ON u.id = e.autor_id
      ORDER BY e.criado_em DESC
    `;

    return res.json({ estagios });
  } catch (err) {
    console.error("Erro ao listar estágios:", err);
    return res.status(500).json({ error: "Erro interno ao listar vagas." });
  }
});

// Cadastrar nova vaga de estágio/emprego
router.post("/estagios", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { titulo, empresa, local_ou_modelo, descricao, requisitos } = req.body;

    if (!titulo || !empresa || !descricao) {
      return res.status(400).json({ error: "Título, empresa e descrição são obrigatórios." });
    }

    const inserido = await sql`
      INSERT INTO estagios (titulo, empresa, local_ou_modelo, descricao, requisitos, autor_id)
      VALUES (
        ${titulo},
        ${empresa},
        ${local_ou_modelo || "Presencial"},
        ${descricao},
        ${requisitos ?? null},
        ${req.user!.id}
      )
      RETURNING id, titulo, empresa, local_ou_modelo, descricao, requisitos, criado_em
    `;

    return res.status(201).json({ estagio: inserido[0] });
  } catch (err) {
    console.error("Erro ao cadastrar vaga:", err);
    return res.status(500).json({ error: "Erro interno ao cadastrar vaga." });
  }
});

export default router;