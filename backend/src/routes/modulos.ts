import { Router, Request, Response } from "express";
import { sql } from "../db";

const router = Router();

// ==================== CURSOS ====================
router.get("/cursos", async (_req: Request, res: Response) => {
  try {
    const rows = await sql`
      SELECT id, titulo, descricao, modalidade, carga_horaria, criado_em
      FROM cursos
      ORDER BY criado_em DESC
    `;
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Erro ao listar cursos", details: String(err) });
  }
});

router.post("/cursos", async (req: Request, res: Response) => {
  const { titulo, descricao, modalidade, carga_horaria } = req.body;

  if (!titulo || !descricao) {
    return res.status(400).json({ error: "Campos 'titulo' e 'descricao' são obrigatórios." });
  }

  try {
    const [created] = await sql`
      INSERT INTO cursos (titulo, descricao, modalidade, carga_horaria)
      VALUES (
        ${titulo},
        ${descricao},
        ${modalidade ?? null},
        ${carga_horaria ?? null}
      )
      RETURNING *
    `;
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: "Erro ao cadastrar curso", details: String(err) });
  }
});

router.post("/cursos/:id/inscrever", async (req: Request, res: Response) => {
  const { id: curso_id } = req.params;
  const { usuario_id } = req.body;

  if (!usuario_id) {
    return res.status(400).json({ error: "Campo 'usuario_id' é obrigatório." });
  }

  try {
    const [enrollment] = await sql`
      INSERT INTO inscricoes_cursos (usuario_id, curso_id)
      VALUES (${usuario_id}, ${curso_id})
      ON CONFLICT (usuario_id, curso_id) DO NOTHING
      RETURNING *
    `;

    if (!enrollment) {
      return res.status(200).json({ message: "Usuário já inscrito neste curso." });
    }

    res.status(201).json(enrollment);
  } catch (err) {
    res.status(500).json({ error: "Erro ao inscrever no curso", details: String(err) });
  }
});

// ==================== ESTÁGIOS ====================
router.get("/estagios", async (_req: Request, res: Response) => {
  try {
    const rows = await sql`
      SELECT id, titulo, empresa, local_ou_modelo, descricao, requisitos, autor_id, criado_em
      FROM estagios
      ORDER BY criado_em DESC
    `;
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Erro ao listar estágios", details: String(err) });
  }
});

router.post("/estagios", async (req: Request, res: Response) => {
  const { titulo, empresa, local_ou_modelo, descricao, requisitos, autor_id } = req.body;

  if (!titulo || !empresa || !descricao) {
    return res
      .status(400)
      .json({ error: "Campos 'titulo', 'empresa' e 'descricao' são obrigatórios." });
  }

  try {
    const [created] = await sql`
      INSERT INTO estagios (titulo, empresa, local_ou_modelo, descricao, requisitos, autor_id)
      VALUES (
        ${titulo},
        ${empresa},
        ${local_ou_modelo ?? null},
        ${descricao},
        ${requisitos ?? null},
        ${autor_id ?? null}
      )
      RETURNING *
    `;
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: "Erro ao cadastrar estágio", details: String(err) });
  }
});

// ==================== FÓRUM ====================
router.get("/forum/topicos", async (_req: Request, res: Response) => {
  try {
    const topicos = await sql`
      SELECT id, titulo, conteudo, autor_id, criado_em
      FROM topicos_forum
      ORDER BY criado_em DESC
    `;

    const respostas = await sql`
      SELECT id, topico_id, autor_id, conteudo, criado_em
      FROM respostas_forum
      ORDER BY criado_em ASC
    `;

    const respostasPorTopico = new Map<string, typeof respostas>();
    for (const r of respostas) {
      const lista = respostasPorTopico.get(r.topico_id) ?? [];
      lista.push(r);
      respostasPorTopico.set(r.topico_id, lista);
    }

    const resultado = topicos.map((t) => ({
      ...t,
      respostas: respostasPorTopico.get(t.id) ?? [],
    }));

    res.json(resultado);
  } catch (err) {
    res.status(500).json({ error: "Erro ao listar tópicos do fórum", details: String(err) });
  }
});

router.post("/forum/topicos", async (req: Request, res: Response) => {
  const { titulo, conteudo, autor_id } = req.body;

  if (!titulo || !conteudo || !autor_id) {
    return res
      .status(400)
      .json({ error: "Campos 'titulo', 'conteudo' e 'autor_id' são obrigatórios." });
  }

  try {
    const [created] = await sql`
      INSERT INTO topicos_forum (titulo, conteudo, autor_id)
      VALUES (${titulo}, ${conteudo}, ${autor_id})
      RETURNING *
    `;
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: "Erro ao criar tópico", details: String(err) });
  }
});

router.post("/forum/topicos/:id/respostas", async (req: Request, res: Response) => {
  const { id: topico_id } = req.params;
  const { conteudo, autor_id } = req.body;

  if (!conteudo || !autor_id) {
    return res.status(400).json({ error: "Campos 'conteudo' e 'autor_id' são obrigatórios." });
  }

  try {
    const [created] = await sql`
      INSERT INTO respostas_forum (topico_id, autor_id, conteudo)
      VALUES (${topico_id}, ${autor_id}, ${conteudo})
      RETURNING *
    `;
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: "Erro ao enviar resposta", details: String(err) });
  }
});

export default router;
