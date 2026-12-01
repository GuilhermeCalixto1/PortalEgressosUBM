import { Router, Request, Response } from "express";
import { sql } from "../db";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();

// Listar todos os cursos (e marcar se o usuário logado já está inscrito)
router.get("/cursos", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const cursos = await sql`
      SELECT
        c.id,
        c.titulo,
        c.descricao,
        c.modalidade,
        c.carga_horaria,
        c.criado_em,
        COUNT(DISTINCT ic_all.id)::int AS total_inscritos,
        EXISTS (
          SELECT 1 FROM inscricoes_cursos ic_me
          WHERE ic_me.curso_id = c.id AND ic_me.usuario_id = ${req.user!.id}
        ) AS inscrito
      FROM cursos c
      LEFT JOIN inscricoes_cursos ic_all ON ic_all.curso_id = c.id
      GROUP BY c.id
      ORDER BY c.criado_em DESC
    `;

    return res.json({ cursos });
  } catch (err) {
    console.error("Erro ao listar cursos:", err);
    return res.status(500).json({ error: "Erro interno ao listar cursos." });
  }
});

// Cadastrar / compartilhar novo curso
router.post("/cursos", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { titulo, descricao, modalidade, carga_horaria } = req.body;

    if (!titulo || !descricao) {
      return res.status(400).json({ error: "Título e descrição são obrigatórios." });
    }

    const inserido = await sql`
      INSERT INTO cursos (titulo, descricao, modalidade, carga_horaria)
      VALUES (
        ${titulo},
        ${descricao},
        ${modalidade || "Presencial"},
        ${carga_horaria ? Number(carga_horaria) : null}
      )
      RETURNING id, titulo, descricao, modalidade, carga_horaria, criado_em
    `;

    return res.status(201).json({ curso: { ...inserido[0], total_inscritos: 0, inscrito: false } });
  } catch (err) {
    console.error("Erro ao cadastrar curso:", err);
    return res.status(500).json({ error: "Erro interno ao cadastrar curso." });
  }
});

// Inscrever usuário logado em um curso
router.post("/cursos/:id/inscrever", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const cursoExiste = await sql`SELECT id FROM cursos WHERE id = ${id}`;
    if (cursoExiste.length === 0) {
      return res.status(404).json({ error: "Curso não encontrado." });
    }

    await sql`
      INSERT INTO inscricoes_cursos (usuario_id, curso_id)
      VALUES (${req.user!.id}, ${id})
      ON CONFLICT (usuario_id, curso_id) DO NOTHING
    `;

    return res.status(201).json({ message: "Inscrição realizada com sucesso!" });
  } catch (err) {
    console.error("Erro ao inscrever no curso:", err);
    return res.status(500).json({ error: "Erro interno ao realizar inscrição." });
  }
});

export default router;