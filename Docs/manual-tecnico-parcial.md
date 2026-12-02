# Manual Técnico Parcial — Portal de Egressos FAETERJ

**Disciplina:** Práticas Extensionistas Integradoras III — Engenharia de Software (UBM)  
**Instituição Parceira:** FAETERJ (Faculdade de Educação Tecnológica do Estado do Rio de Janeiro)  
**Repositório:** `https://github.com/GuilhermeCalixto1/PortalEgressosUBM`

---

## 1. Visão Geral da Arquitetura

O **Portal de Egressos FAETERJ** adota uma arquitetura cliente-servidor desacoplada em três camadas:

1. **Camada de Apresentação (Frontend):** aplicação SPA (*Single Page Application*) desenvolvida em **React 19**, **TypeScript 5.7**, **Tailwind CSS 4** e empacotada com **Vite 8** (executando localmente na porta `8443`).
2. **Camada de Serviços e Regras de Negócio (Back-end):** API REST desenvolvida em **Node.js 22** com **Express** e **TypeScript**, responsável por autenticação via **JWT**, validação de regras de negócio e execução de consultas SQL parametrizadas.
3. **Camada de Persistência (Banco de Dados):** banco relacional **PostgreSQL** hospedado na plataforma **Neon** (`@neondatabase/serverless`), utilizando SQL puro sem ORM e nomenclatura em português.

```text
[ Navegador (React + Vite :8443) ]
               │  HTTP / JSON (Authorization: Bearer <JWT>)
               ▼
[ API REST (Node.js + Express :3001) ]
               │  SQL Parametrizado (SSL)
               ▼
[ Banco de Dados Neon (PostgreSQL) ]
```

---

## 2. Autenticação e Controle de Acesso

- **Cadastro e Login:** o back-end recebe as credenciais do usuário, armazena a senha em formato hash (`senha_hash`) na tabela `usuarios` e retorna um token **JWT** assinado contendo `id`, `email` e `perfil`.
- **Perfis Suportados:** restritos via *constraint* no banco de dados (`chk_perfil_usuario`) aos valores `'egresso'`, `'aluno'` e `'professor'`.
- **Proteção de Rotas:**
  - **No back-end:** o middleware `requireAuth` (`backend/src/middleware/auth.ts`) intercepta requisições protegidas, valida o cabeçalho `Authorization: Bearer <token>` e injeta `req.user`.
  - **No frontend:** o contexto `AuthContext` (`src/contexts/AuthContext.tsx`) persiste a sessão e o componente `App.tsx` bloqueia o acesso às páginas internas quando `isAuthenticated` é falso, exibindo a `LoginPage`.

---

## 3. Contrato Resumido da API REST

| Método | Rota | Autenticação | Descrição |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Pública | Verifica conectividade com a API e versão do PostgreSQL no Neon. |
| `POST` | `/auth/register` | Pública | Cadastra novo usuário (`nome`, `email`, `senha`, `perfil`, `nome_curso`, `ano_formatura`). |
| `POST` | `/auth/login` | Pública | Autentica o usuário e retorna token JWT e dados do perfil. |
| `GET` | `/auth/me` | JWT (`Bearer`) | Retorna os dados do usuário autenticado. |
| `GET` | `/cursos` | JWT (`Bearer`) | Lista os cursos cadastrados, total de inscritos e status de inscrição do usuário. |
| `POST` | `/cursos` | JWT (`Bearer`) | Cadastra um novo curso de extensão/capacitação. |
| `POST` | `/cursos/:id/inscrever` | JWT (`Bearer`) | Inscreve o usuário autenticado em um curso específico. |
| `GET` | `/estagios` | JWT (`Bearer`) | Lista oportunidades de estágio e vagas divulgadas. |
| `POST` | `/estagios` | JWT (`Bearer`) | Publica uma nova oportunidade de estágio/vaga. |
| `GET` | `/forum/topicos` | JWT (`Bearer`) | Lista os tópicos recentes do fórum com metadados do autor e contagem de respostas. |
| `GET` | `/forum/topicos/:id` | JWT (`Bearer`) | Retorna detalhes de um tópico e suas respostas em ordem cronológica. |
| `POST` | `/forum/topicos` | JWT (`Bearer`) | Cria um novo tópico de discussão no fórum. |
| `POST` | `/forum/topicos/:id/respostas` | JWT (`Bearer`) | Adiciona uma resposta a um tópico existente. |

---

## 4. Estrutura de Dados e Scripts SQL

Toda a modelagem relacional (tabelas `usuarios`, `cursos`, `inscricoes_cursos`, `estagios`, `topicos_forum` e `respostas_forum`), o Diagrama Entidade-Relacionamento (DER) e o dicionário de dados completo estão documentados em [`Docs/banco-de-dados.md`](banco-de-dados.md), acompanhados dos scripts executáveis em [`Banco_de_dados/schema.sql`](../Banco_de_dados/schema.sql) e [`Banco_de_dados/seed.sql`](../Banco_de_dados/seed.sql).

---

## 5. Procedimentos de Implantação Local

1. Configurar a base no **Neon** (`console.neon.tech`), obter a *Connection String* com `sslmode=require` e executar `Banco_de_dados/schema.sql` seguido de `Banco_de_dados/seed.sql`.
2. Configurar `backend/.env` (`DATABASE_URL`, `JWT_SECRET`, `PORT=3001`) e executar `npm run dev` dentro de `backend/`.
3. Executar `pnpm dev` na raiz do repositório para subir o frontend em `http://localhost:8443`.