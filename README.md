# Portal de Egressos FAETERJ

Plataforma web para integração, acompanhamento profissional e divulgação de oportunidades acadêmicas e de carreira para egressos, alunos e professores da **FAETERJ (Faculdade de Educação Tecnológica do Estado do Rio de Janeiro)**, desenvolvida por estudantes de Engenharia de Software do **UBM (Centro Universitário de Barra Mansa)** na disciplina de *Práticas Extensionistas Integradoras III*.

---

## Sobre o Projeto

Após a conclusão da graduação, instituições de ensino superior frequentemente perdem o contato estruturado com seus ex-alunos, dificultando o acompanhamento da inserção profissional e a troca de experiências entre gerações de estudantes.

O **Portal de Egressos FAETERJ** resolve esse problema centralizando em um único ambiente:
- Cadastro e autenticação por perfil (`egresso`, `aluno` e `professor`);
- Divulgação e consulta de **estágios e vagas** na área de tecnologia;
- Catálogo e inscrição em **cursos de extensão e capacitação**;
- **Fórum comunitário** para discussão sobre mercado de trabalho, processos seletivos e networking.

**Parceiro Extensionista:** FAETERJ (Faculdade de Educação Tecnológica do Estado do Rio de Janeiro).

---

## Tecnologias Utilizadas

| Tecnologia | Versão | Para que serve |
| :--- | :--- | :--- |
| **React** | `19` | Construção da interface web reativa e componentizada |
| **Vite** | `8` | Empacotador (*bundler*) e servidor de desenvolvimento frontend |
| **TypeScript** | `5.7` | Tipagem estática no frontend e no back-end |
| **Tailwind CSS** | `4` | Estilização responsiva baseada em classes utilitárias |
| **Node.js** | `22` | Ambiente de execução da API REST no back-end |
| **Express** | `4` / `5` | Roteamento HTTP e middlewares da API REST |
| **PostgreSQL (Neon)** | `17` | Banco de dados relacional em nuvem (plano gratuito) |
| **pnpm / npm** | `10.34.3` | Gerenciamento de pacotes e dependências |

---

## Pré-requisitos

Antes de executar o projeto localmente, certifique-se de ter instalado:
- **Node.js** (versão `22` ou superior) — [Download oficial](https://nodejs.org/)
- **pnpm** (versão `10.34.3` ou compatível) ou **npm**
- Uma conta e banco PostgreSQL configurado no **Neon** — [console.neon.tech](https://console.neon.tech)

Para conferir as versões instaladas no terminal:

```bash
node -v
pnpm -v
```

---

## Instalação

1. Clone o repositório oficial:

```bash
git clone https://github.com/GuilhermeCalixto1/PortalEgressosUBM.git
cd PortalEgressosUBM
```

2. Instale as dependências do frontend (na raiz do projeto):

```bash
pnpm install
```

3. Instale as dependências do back-end:

```bash
cd backend
npm install
cd ..
```

---

## Configuração

O sistema exige variáveis de ambiente para conectar o back-end ao banco **Neon (PostgreSQL)** e apontar o frontend para a API local.

1. Na pasta `backend/`, crie um arquivo `.env` com base nas variáveis abaixo:

```env
DATABASE_URL=postgresql://usuario:senha@ep-seu-endpoint.aws.neon.tech/neondb?sslmode=require
JWT_SECRET=sua_chave_secreta_jwt
PORT=3001
```

2. Na raiz do projeto (frontend), crie um arquivo `.env` caso queira sobrescrever a URL padrão da API:

```env
VITE_API_URL=http://localhost:3001
```

3. No console do **Neon**, execute os scripts [`Banco_de_dados/schema.sql`](Banco_de_dados/schema.sql) e [`Banco_de_dados/seed.sql`](Banco_de_dados/seed.sql) para criar as tabelas e dados iniciais.

---

## Como Executar

1. **Inicie o servidor back-end** (em um terminal):

```bash
cd backend
npm run dev
```

Quando iniciar corretamente, o terminal exibirá:
```text
API Portal Egressos UBM rodando em http://localhost:3001
```

2. **Inicie o frontend** (em outro terminal, na raiz do projeto):

```bash
pnpm dev
```

O Vite iniciará a aplicação na porta configurada em `vite.config.ts` (`strictPort`):
- Acesse no navegador: **`http://localhost:8443`**

---

## Exemplo de Uso

1. Acesse `http://localhost:8443` e utilize a tela de **Cadastro / Login** informando nome, e-mail, senha e perfil (`egresso`, `aluno` ou `professor`).
2. Na tela **Início**, visualize o resumo do portal e acesse rapidamente os módulos principais.
3. Em **Estágios**, consulte oportunidades cadastradas ou publique uma nova vaga.
4. Em **Cursos**, visualize os cursos disponíveis, confira a carga horária e registre sua inscrição.
5. Em **Fórum**, crie um novo tópico de discussão e envie respostas em publicações existentes.

---

## Testes

Atualmente o projeto **não possui suíte de testes automatizados** configurada. A validação das funcionalidades é realizada por meio de **roteiro de teste manual ponta a ponta**:

1. Verificar saúde da API acessando `GET http://localhost:3001/health` (deve retornar `status: "ok"` e a versão do PostgreSQL no Neon).
2. Realizar cadastro de um novo usuário e efetuar login, confirmando o armazenamento do token JWT e o redirecionamento para a página inicial.
3. Publicar um tópico e uma resposta no **Fórum**, recarregar a página (`F5`) e confirmar que os registros permanecem persistidos no banco de dados Neon.

---

## Estrutura do Projeto

```text
PortalEgressosUBM/
├── Banco_de_dados/
│   ├── schema.sql               # Script DDL de criação das tabelas, constraints e índices
│   └── seed.sql                 # Dados iniciais de exemplo para desenvolvimento
├── Docs/
│   ├── banco-de-dados.md        # Documentação relacional, DER e dicionário de dados
│   ├── manual-tecnico-parcial.md# Manual técnico parcial da arquitetura e API
│   └── product-backlog.md       # Product Backlog atualizado da equipe
├── backend/
│   └── src/
│       ├── db.ts                # Conexão serverless com o Neon PostgreSQL
│       ├── middleware/auth.ts   # Validação de token JWT
│       ├── routes/              # Rotas REST (auth, cursos, estagio, modulos/forum)
│       └── server.ts            # Inicialização do servidor Express
├── src/
│   ├── components/NavBar.tsx    # Barra de navegação superior e identidade visual
│   ├── contexts/AuthContext.tsx # Gerenciamento global de sessão e token
│   ├── pages/                   # Páginas: LoginPage, HomePage, CursosPage, EstagiosPage, ForumPage
│   └── App.tsx                  # Roteamento de telas e proteção de acesso autenticado
├── index.html
├── LICENSE
├── package.json
├── vite.config.ts
└── README.md
```

---

## Documentação Complementar

- [Manual Técnico Parcial](Docs/manual-tecnico-parcial.md)
- [Estrutura do Banco de Dados e DER](Docs/banco-de-dados.md)
- [Product Backlog Atualizado](Docs/product-backlog.md)

---

## Equipe

Projeto desenvolvido pelos estudantes de Engenharia de Software (UBM):

- **Guilherme Calixto** — [@GuilhermeCalixto1](https://github.com/GuilhermeCalixto1)
- **Lucas Brum** — [@BrumLuxs](https://github.com/BrumLuxs)
- **Anna Beatriz Moreira** — [@annamoreiraxz](https://github.com/annamoreiraxz)
- **Barbara Barros** — [@barbara2005babiii-create](https://github.com/barbara2005babiii-create)
- **Anna Luiza Rezende** — [@annaprezende](https://github.com/annaprezende)
- **Anna Julia** — [@Najustar](https://github.com/Najustar)

---

## Licença

Este projeto está licenciado sob a **[Licença MIT](LICENSE)** — permitindo livre uso, modificação e distribuição pela instituição parceira (**FAETERJ**) e pela comunidade acadêmica.