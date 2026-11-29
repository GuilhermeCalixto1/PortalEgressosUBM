import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { sql } from "../db";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();

router.post("/auth/register", async (req: Request, res: Response) => {
  try {
    const { nome, email, senha, perfil, ano_formatura, nome_curso } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({ error: "Nome, e-mail e senha são obrigatórios." });
    }

    const perfisValidos = ["egresso", "aluno", "professor"];
    const perfilFinal = perfil && perfisValidos.includes(perfil) ? perfil : "egresso";

    const existente = await sql`SELECT id FROM usuarios WHERE email = ${email}`;
    if (existente.length > 0) {
      return res.status(409).json({ error: "Este e-mail já está cadastrado." });
    }

    const senha_hash = await bcrypt.hash(senha, 10);

    const inserido = await sql`
      INSERT INTO usuarios (nome, email, senha_hash, perfil, ano_formatura, nome_curso)
      VALUES (
        ${nome},
        ${email},
        ${senha_hash},
        ${perfilFinal},
        ${ano_formatura ?? null},
        ${nome_curso ?? null}
      )
      RETURNING id, nome, email, perfil, ano_formatura, nome_curso, criado_em
    `;

    return res.status(201).json({ usuario: inserido[0] });
  } catch (err) {
    console.error("Erro no cadastro:", err);
    return res.status(500).json({ error: "Erro interno ao cadastrar usuário." });
  }
});

router.post("/auth/login", async (req: Request, res: Response) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ error: "E-mail e senha são obrigatórios." });
    }

    const usuarios = await sql`SELECT * FROM usuarios WHERE email = ${email}`;
    if (usuarios.length === 0) {
      return res.status(401).json({ error: "Credenciais inválidas." });
    }

    const usuario = usuarios[0];
    const senhaValida = await bcrypt.compare(senha, usuario.senha_hash);
    if (!senhaValida) {
      return res.status(401).json({ error: "Credenciais inválidas." });
    }

    const token = jwt.sign(
      { id: usuario.id, email: usuario.email, perfil: usuario.perfil },
      process.env.JWT_SECRET || "secret",
      { expiresIn: "7d" }
    );

    const { senha_hash, ...usuarioSemSenha } = usuario;
    return res.json({ token, usuario: usuarioSemSenha });
  } catch (err) {
    console.error("Erro no login:", err);
    return res.status(500).json({ error: "Erro interno ao realizar login." });
  }
});

router.get("/auth/me", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const usuarios = await sql`
      SELECT id, nome, email, perfil, ano_formatura, nome_curso, biografia, url_linkedin, criado_em, atualizado_em
      FROM usuarios
      WHERE id = ${req.user!.id}
    `;

    if (usuarios.length === 0) {
      return res.status(404).json({ error: "Usuário não encontrado." });
    }

    return res.json({ usuario: usuarios[0] });
  } catch (err) {
    console.error("Erro ao buscar perfil:", err);
    return res.status(500).json({ error: "Erro interno ao buscar perfil." });
  }
});

router.patch("/users/me", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { nome, ano_formatura, nome_curso, biografia, url_linkedin } = req.body;

    const atualizado = await sql`
      UPDATE usuarios
      SET
        nome = COALESCE(${nome ?? null}, nome),
        ano_formatura = COALESCE(${ano_formatura ?? null}, ano_formatura),
        nome_curso = COALESCE(${nome_curso ?? null}, nome_curso),
        biografia = COALESCE(${biografia ?? null}, biografia),
        url_linkedin = COALESCE(${url_linkedin ?? null}, url_linkedin),
        atualizado_em = NOW()
      WHERE id = ${req.user!.id}
      RETURNING id, nome, email, perfil, ano_formatura, nome_curso, biografia, url_linkedin, criado_em, atualizado_em
    `;

    return res.json({ usuario: atualizado[0] });
  } catch (err) {
    console.error("Erro ao atualizar perfil:", err);
    return res.status(500).json({ error: "Erro interno ao atualizar perfil." });
  }
});

export default router;