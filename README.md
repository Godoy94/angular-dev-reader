# Leitor Dev (`angular-dev-reader`)

Portal de leitura de artigos técnicos para desenvolvedores construído em **Angular 22**, **TypeScript** e **Signals**, consumindo em tempo real a **API pública DEV.to / Forem** (sem necessidade de chave de API).

![Captura de tela do Leitor Dev](docs/screenshot.png)

## Funcionalidades

- **Curadoria por tema**: chips rápidos para `angular`, `typescript`, `javascript`, `webdev`, `architecture` e `devops`.
- **Filtro de período**: alterne entre artigos da **Semana**, **Mês**, **Ano** ou **Recentes**.
- **Busca local instantânea**: filtre os artigos carregados por título, descrição, autor ou tag.
- **Leitor limpo em modal**: carrega o conteúdo completo via `/api/articles/{id}` e renderiza títulos, parágrafos, listas, citações e blocos de código de forma segura (sem `innerHTML`).
- **Lista de Leitura e controle de Lidos**: salve artigos favoritos e acompanhe o que já leu com persistência automática em `localStorage`.
- **Estados completos de interface**: skeleton de carregamento, tratamento de erro com botão de nova tentativa e estados vazios informativos.

## API pública utilizada

- **DEV.to / Forem API** (pública e sem chave):
  - Listagem: `GET https://dev.to/api/articles?per_page=24&tag=<tag>&top=<dias>`
  - Detalhes: `GET https://dev.to/api/articles/{id}`

## Stack

- **Angular 22.3.4** (Standalone Components, Signals, `@if`/`@for`/`@switch`, `provideHttpClient`)
- **TypeScript** (modo `strict`)
- **Vitest** + **jsdom** + `provideHttpClientTesting()` (34 testes unitários e de componente com HTTP mockado)
- **ESLint** (`angular-eslint`)
- **GitHub Actions** (CI em Node 22: lint, testes e build)

## Estrutura do projeto

```text
src/
├── app/
│   ├── components/
│   │   ├── article-card/       # Cartão de artigo com ações de leitura e salvamento
│   │   └── article-modal/      # Modal leitor seguro com renderização em blocos
│   ├── models/
│   │   └── article.model.ts    # Interfaces e constantes de tags/períodos
│   ├── services/
│   │   ├── dev-article.service.ts      # Integração HttpClient com a API DEV.to
│   │   └── reading-storage.service.ts  # Persistência em localStorage com Signals
│   ├── utils/
│   │   └── markdown-parser.ts  # Parser seguro de Markdown para blocos estruturados
│   ├── app.ts / app.html / app.scss
│   └── app.spec.ts
└── styles.scss
```

## Como executar localmente

```bash
npm install
npm start        # Servidor de desenvolvimento em http://localhost:4200
npm run lint     # Verificação de lint (angular-eslint)
npm test         # Testes unitários e de componente (Vitest)
npm run build    # Build de produção
```
