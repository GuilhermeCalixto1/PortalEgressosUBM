import { Router, Response } from "express";
import { sql } from "../db";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();

router.get("/forum/topicos", requireAuth, async (_req: AuthRequest, res: Response) => {
  try {
    const topicos = await sql`
      SELECT
        t.id,
        t.titulo,
        t.conteudo,
        t.autor_id,
        t.criado_em,
        u.nome AS autor_nome,
        u.nome_curso AS autor_curso,
        u.perfil AS autor_perfil,
        COUNT(r.id)::int AS total_respostas
      FROM topicos_forum t
      LEFT JOIN usuarios u ON u.id = t.autor_id
      LEFT JOIN respostas_forum r ON r.topico_id = t.id
      GROUP BY t.id, u.nome, u.nome_curso, u.perfil
      ORDER BY t.criado_em DESC
    `;

    return res.json({ topicos });
  } catch (err) {
    console.error("Erro ao listar tópicos:", err);
    return res.status(500).json({ error: "Erro interno ao listar tópicos do fórum." });
  }
});

router.get("/forum/topicos/:id", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const respostas = await sql`
      SELECT
        r.id,
        r.topico_id,
        r.conteudo,
        r.criado_em,
        u.nome AS autor_nome,
        u.perfil AS autor_perfil
      FROM respostas_forum r
      LEFT JOIN usuarios u ON u.id = r.autor_id
      WHERE r.topico_id = ${id}
      ORDER BY r.criado_em ASC
    `;

    return res.json({ respostas });
  } catch (err) {
    console.error("Erro ao buscar respostas:", err);
    return res.status(500).json({ error: "Erro interno ao buscar respostas." });
  }
});

router.post("/forum/topicos", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { titulo, conteudo } = req.body;

    if (!titulo || !conteudo) {
      return res.status(400).json({ error: "Título e conteúdo são obrigatórios." });
    }

    const [created] = await sql`
      INSERT INTO topicos_forum (titulo, conteudo, autor_id)
      VALUES (${titulo}, ${conteudo}, ${req.user!.id})
      RETURNING id, titulo, conteudo, autor_id, criado_em
    `;

    return res.status(201).json({ topico: { ...created, total_respostas: 0 } });
  } catch (err) {
    console.error("Erro ao criar tópico:", err);
    return res.status(500).json({ error: "Erro interno ao criar tópico." });
  }
});

router.post("/forum/topicos/:id/respostas", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { id: topico_id } = req.params;
    const { conteudo } = req.body;

    if (!conteudo) {
      return res.status(400).json({ error: "Conteúdo da resposta é obrigatório." });
    }

    const [created] = await sql`
      INSERT INTO respostas_forum (topico_id, autor_id, conteudo)
      VALUES (${topico_id}, ${req.user!.id}, ${conteudo})
      RETURNING id, topico_id, autor_id, conteudo, criado_em
    `;

    return res.status(201).json({ resposta: created });
  } catch (err) {
    console.error("Erro ao enviar resposta:", err);
    return res.status(500).json({ error: "Erro interno ao enviar resposta." });
  }
});

export default router;