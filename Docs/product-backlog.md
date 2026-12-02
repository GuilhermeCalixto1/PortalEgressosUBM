# Product Backlog — Portal de Egressos

## Épico 1 — Cursos e Inscrições (`cursos`, `inscricoes_cursos`)
- **HU-01 — Visualizar cursos disponíveis:** Como egresso, aluno ou professor, quero listar os cursos cadastrados (título, descrição, modalidade e carga horária) para escolher opções de capacitação.
  - *Critério de aceite:* `GET /cursos` retorna a lista de cursos ordenados por `criado_em DESC`.
- **HU-02 — Cadastrar novo curso:** Como administrador/gestor, quero cadastrar um curso com título e descrição (e opcionalmente modalidade e carga horária) para disponibilizá-lo no portal.
  - *Critério de aceite:* `POST /cursos` valida campos obrigatórios, insere na tabela `cursos` e retorna HTTP `201`.
- **HU-03 — Inscrever-se em curso:** Como usuário autenticado (`usuario_id`), quero me inscrever em um curso sem gerar inscrições duplicadas.
  - *Critério de aceite:* `POST /cursos/:id/inscrever` respeita a restrição única `(usuario_id, curso_id)`.

## Épico 2 — Estágios e Vagas (`estagios`)
- **HU-04 — Consultar vagas e estágios:** Como egresso ou aluno, quero visualizar as oportunidades disponíveis e seus requisitos para me candidatar.
  - *Critério de aceite:* `GET /estagios` retorna os registros da tabela `estagios` ordenados por `criado_em DESC`.
- **HU-05 — Publicar estágio/vaga:** Como usuário do portal, quero divulgar uma oportunidade informando título, empresa, modelo/local, descrição e requisitos.
  - *Critério de aceite:* `POST /estagios` valida campos obrigatórios, persiste em `estagios` e retorna HTTP `201`.

## Épico 3 — Fórum da Comunidade (`topicos_forum`, `respostas_forum`)
- **HU-06 — Listar e criar tópicos de discussão:** Como usuário (`autor_id`), quero abrir novos tópicos e ler discussões existentes no fórum.
  - *Critério de aceite:* `GET /forum/topicos` retorna tópicos com suas respectivas respostas e `POST /forum/topicos` cria um novo tópico (`201`).
- **HU-07 — Responder a um tópico:** Como usuário (`autor_id`), quero publicar respostas em um tópico existente para participar da troca de experiências.
  - *Critério de aceite:* `POST /forum/topicos/:id/respostas` vincula a resposta ao `topico_id` e retorna HTTP `201`.
