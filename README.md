# HANGMAN

Jogo da forca em estilo arcade para a web. É a versão visual do [jogo original em C++ para terminal](https://github.com/g4brielosoares/Hangman), com a mesma lógica.

Roda todo no navegador: sem login, sem banco de dados e sem servidor. O recorde fica salvo no `localStorage`.

O plano completo (regras, arquitetura, visual, áudio e fases) está em [PLANO.md](PLANO.md).

## Stack

Svelte 5 + TypeScript + Vite · CSS com design tokens · Web Audio API · Vitest + Playwright · deploy na Cloudflare (Workers com arquivos estáticos).

## Desenvolvimento

Requer Node 22.12 ou mais recente (o CI usa a versão do `.nvmrc`).

```sh
npm install
npx playwright install chromium   # só na primeira vez, para os testes e2e
npm run dev
```

| Script                            | O que faz                                                                                                        |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `npm run dev`                     | Servidor de desenvolvimento em http://localhost:5173                                                             |
| `npm run build`                   | Build de produção em `dist/`                                                                                     |
| `npm run preview`                 | Gera o build e serve em http://localhost:4173                                                                    |
| `npm run dev:lan` / `preview:lan` | Iguais, mas acessíveis pelo celular na mesma rede                                                                |
| `npm run check`                   | Checagem de tipos (TS + Svelte)                                                                                  |
| `npm run lint`                    | Prettier, ESLint e Stylelint                                                                                     |
| `npm run format`                  | Corrige formatação e o que o lint souber corrigir                                                                |
| `npm test`                        | Testes de unidade (Vitest)                                                                                       |
| `npm run test:e2e`                | Testes ponta a ponta no build (rode `npm run build` antes). Usam a porta 4174 e não disputam com o seu `preview` |
| `npm run cf:dev`                  | Roda o build no ambiente local da Cloudflare                                                                     |
| `npm run icons`                   | Regera os ícones PNG do PWA a partir de `public/favicon.svg`                                                     |

## Regras do projeto

- `src/domain/` é lógica pura: o ESLint bloqueia imports de Svelte, de outras camadas e de APIs do navegador.
- Cores, espaçamentos, raios, sombras, fontes e durações só vêm de tokens (`src/styles/tokens.css`); o Stylelint bloqueia valores soltos.
- Textos visíveis vêm do módulo i18n (a partir da Fase 2).

## Deploy

Feito pelo painel da Cloudflare (_Workers & Pages → Create → Import a repository_), com:

| Campo          | Valor                 |
| -------------- | --------------------- |
| Build command  | `npm run build`       |
| Deploy command | `npx wrangler deploy` |

O [wrangler.jsonc](wrangler.jsonc) diz à Cloudflare para servir só os arquivos estáticos de `dist/`, sem código de servidor, no domínio `hangman.soareso.com` (Custom Domain: o deploy cria o DNS e o certificado; a zona `soareso.com` precisa estar na mesma conta). O projeto não tem script de deploy, e o GitHub Actions ([ci.yml](.github/workflows/ci.yml)) apenas verifica tipos, lint, testes e build.
