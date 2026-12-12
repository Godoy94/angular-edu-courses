# Trilha Saber — plataforma de cursos online em Angular

[![CI](https://github.com/Godoy94/angular-edu-courses/actions/workflows/ci.yml/badge.svg)](https://github.com/Godoy94/angular-edu-courses/actions/workflows/ci.yml)

Plataforma fictícia de cursos online feita com **Angular 22** (componentes standalone, Signals e o novo control flow). O aluno navega pelo catálogo, assiste às aulas, marca o que concluiu, faz o quiz de cada módulo e, ao chegar a 100%, emite o certificado. Todos os dados são locais (mock) e o progresso fica salvo no `localStorage`. Não há backend, chaves de API nem segredos.

![Catálogo de cursos da Trilha Saber](docs/screenshot.png)

## Funcionalidades

- **Catálogo com filtros** por categoria, nível e duração, além de busca textual (sem diferenciar acentos). Todos os filtros ficam nos **query params da URL** (`/cursos?categoria=front-end&nivel=iniciante&q=react`), então dá para compartilhar o link e usar o voltar do navegador.
- **Detalhe do curso** com módulos, aulas (vídeo ou leitura), duração, status de cada aula e do quiz, e um botão "Começar/Continuar" que leva à próxima aula pendente.
- **Player de aula** com placeholder de vídeo (reprodução simulada) ou texto, sumário lateral, navegação anterior/próxima e o botão **Marcar como concluída** (`aria-pressed`).
- **Store de progresso com Signals** (`ProgressStore`): aulas concluídas, notas dos quizzes (melhor nota, tentativas e aprovação), última aula visitada e data de conclusão. Tudo é persistido no `localStorage`, com leitura defensiva de dados corrompidos.
- **Quiz de fim de módulo** com formulário reativo (`FormRecord` + `Validators.required`), resumo de questões sem resposta, nota, aprovação a partir de 70%, gabarito comentado por questão e opção de refazer.
- **Meu aprendizado**: painel com indicadores, barras de progresso dos cursos em andamento, cursos concluídos e recomendações.
- **Certificado** com nome do aluno (formulário validado), carga horária, data, código de verificação e versão para impressão/PDF. A rota é protegida pelo **guard funcional** `certificateGuard`, que só libera o acesso com o curso 100% concluído.
- **Rotas lazy** (`loadComponent`) para todas as páginas, títulos por rota e página 404.
- **Acessibilidade**: link "Pular para o conteúdo", foco movido para o `h1` a cada navegação, `aria-current` na navegação, barras de progresso com `role="progressbar"`, regiões `aria-live` para feedback, perguntas do quiz em `fieldset/legend`, foco visível e suporte a `prefers-reduced-motion`. O ESLint roda as regras de acessibilidade de template do angular-eslint.

| Detalhe do curso | Aula |
| --- | --- |
| ![Detalhe do curso](docs/detalhe-curso.png) | ![Player de aula](docs/aula.png) |
| **Quiz com feedback** | **Meu aprendizado** |
| ![Quiz](docs/quiz.png) | ![Painel Meu aprendizado](docs/meu-aprendizado.png) |
| **Certificado** | **Mobile** |
| ![Certificado](docs/certificado.png) | ![Versão mobile](docs/mobile.png) |

## Stack

- Angular 22: componentes standalone, Signals (`signal`, `computed`, `effect`, `input`), control flow `@if/@for/@let`, `inject()`, `ChangeDetectionStrategy.OnPush`
- Angular Router com lazy loading, `withComponentInputBinding()` (params e query params como inputs) e guard funcional
- Reactive Forms tipados
- TypeScript em modo strict, com `strictTemplates`
- SCSS com design tokens em CSS custom properties
- Vitest + jsdom (builder `@angular/build:unit-test`) para os testes unitários
- ESLint (angular-eslint + typescript-eslint) e Prettier
- GitHub Actions (Node 22): lint, testes e build

## Estrutura de pastas

```
src/app
├── core
│   ├── data/          # catálogo mock (cursos, módulos, aulas e quizzes)
│   ├── guards/        # certificateGuard
│   ├── models/        # tipos de domínio e rótulos em pt-BR
│   ├── services/      # CourseService, ProgressStore (Signals) e token de storage
│   └── utils/         # filtros, helpers de curso, pontuação do quiz, código do certificado
├── features
│   ├── catalog/       # catálogo com filtros na URL
│   ├── course-detail/ # detalhe do curso e grade de conteúdo
│   ├── lesson-player/ # player de aula
│   ├── quiz/          # quiz do módulo
│   ├── my-learning/   # painel "Meu aprendizado"
│   ├── certificate/   # certificado (rota protegida)
│   └── not-found/     # página 404
├── shared/            # CourseCard e ProgressBar
├── testing/           # helpers de teste e storage em memória
├── app.routes.ts      # rotas lazy
└── app.ts             # shell com navegação e gestão de foco
```

## Como rodar

Pré-requisito: Node.js 22 ou superior.

```bash
npm install
npm start          # ng serve em http://localhost:4200
npm test           # testes unitários (Vitest, sem watch)
npm run lint       # ESLint
npm run build      # build de produção em dist/
```

## Testes

São 82 testes cobrindo:

- `ProgressStore`: cálculo de progresso, melhor nota, conclusão/regressão, persistência e restauração, falha do storage e dados corrompidos
- Pontuação do quiz (`scoreQuiz`), arredondamento, nota mínima e mensagens de feedback
- Filtros do catálogo, parsing seguro dos query params e helpers de curso
- `certificateGuard`, isolado e integrado ao roteador
- Componentes e páginas: catálogo (URL ↔ formulário), detalhe, player, quiz (validação, aprovação, reprovação, refazer), painel, certificado, shell (foco e skip link) e 404

---

Projeto de portfólio de [Gustavo Godoy](https://www.linkedin.com/in/gustavogodoy1994/). A marca Trilha Saber, os cursos e os instrutores são fictícios.
