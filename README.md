<p align="center">
  <img src="docs/cover.svg" alt="HANGMAN: o jogo da forca, em estilo arcade" width="100%">
</p>

<p align="center">
  <a href="https://hangman.soareso.com"><strong>Jogar agora</strong></a>
  ·
  <a href="PLANO.md">Plano do projeto</a>
  ·
  <a href="https://github.com/g4brielosoares/Hangman">Versão original em C++</a>
</p>

<p align="center">
  <a href="https://github.com/g4brielosoares/luciano-hangman/actions/workflows/ci.yml"><img src="https://github.com/g4brielosoares/luciano-hangman/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/Svelte-5-ff3e00?logo=svelte&logoColor=white" alt="Svelte 5">
  <img src="https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/PWA-offline-54d98a" alt="PWA offline">
  <img src="https://img.shields.io/badge/Lighthouse-99%20%2F%20100%20%2F%20100%20%2F%20100-54d98a?logo=lighthouse&logoColor=white" alt="Lighthouse">
</p>

Jogo da forca para o navegador, com visual arcade em verde-claro, sons sintetizados e vibração no celular. É a versão web do [Hangman em C++ para terminal](https://github.com/g4brielosoares/Hangman), com as mesmas regras e sem os bugs da versão original.

Tudo roda no navegador: não há login, banco de dados nem servidor. O recorde e a rodada em andamento ficam no próprio aparelho, e depois da primeira visita o jogo funciona offline.

<p align="center">
  <img src="docs/screenshot-desktop.png" alt="Partida no desktop: forca numa tela de TV de tubo à esquerda, palavra e teclado à direita" width="68%">
  &nbsp;
  <img src="docs/screenshot-mobile.png" alt="Partida no celular: corações, forca, palavra e teclado numa coluna" width="24%">
</p>

## Como jogar

Descubra a palavra secreta letra por letra antes que o boneco seja enforcado. Cada letra errada custa uma vida e acrescenta uma parte ao desenho.

| Dificuldade | Vidas | Dicas no início |
| ----------- | :---: | :-------------: |
| Fácil       |   9   |        2        |
| Médio       |   8   |        1        |
| Difícil     |   7   |        0        |

- **Dica:** revela todas as ocorrências de uma letra ainda oculta. Use o botão ou a tecla `?`.
- **Sequência:** cada palavra acertada soma 1; uma derrota zera. Cada dificuldade guarda o seu recorde.
- **Dicas novas:** ao fim de cada palavra você acumula frações de dica (mais na vitória) até o limite de 5.
- **Letra repetida** não custa vida. Letras com acento contam pela letra base: digitar `C` revela `Ç`.

Dá para jogar só com o teclado: letras para chutar, `?` para a dica, `Enter` para seguir e `Esc` para pausar.

## Recursos

- **Interface em português e inglês.** Começa no idioma do navegador; o idioma das palavras acompanha o da interface.
- **Rodada salva a cada jogada.** Fechou a aba no meio da palavra? Ela volta de onde parou.
- **Offline e instalável (PWA).** O service worker guarda o build na primeira visita.
- **Feedback em três canais:** sons gerados com a Web Audio API (com volume e mudo nas opções), animações e vibração.
- **Acessível:** navegação completa por teclado, anúncios para leitores de tela, contraste AA e `prefers-reduced-motion` respeitado.
- **Responsivo** de 320 px a ultrawide, em pé e deitado, sem rolagem durante a partida.

## Stack

| Área       | Escolha                                                                              |
| ---------- | ------------------------------------------------------------------------------------ |
| Interface  | [Svelte 5](https://svelte.dev) (runes) + TypeScript estrito                          |
| Build      | [Vite](https://vite.dev), com um plugin próprio que gera o service worker            |
| Estilo     | CSS puro com design tokens; fonte Rubik                                              |
| Áudio      | Web Audio API, sem arquivos de som                                                   |
| Testes     | Vitest (regras e persistência) e Playwright (ponta a ponta e acessibilidade com axe) |
| Qualidade  | ESLint, Stylelint e Prettier                                                         |
| Hospedagem | Cloudflare Workers, só com arquivos estáticos                                        |

## Arquitetura

```
src/
├── domain/     regras do jogo em TypeScript puro: sem Svelte, sem DOM, 100% testável
├── stores/     estado da sessão com runes, chamando o domínio
├── services/   armazenamento, áudio, vibração, feedback e service worker
├── ui/         kit de componentes reutilizáveis (botões, teclas, corações, tela de tubo…)
├── features/   telas: título, novo jogo, partida, opções e ajuda
├── i18n/       textos em PT-BR e EN, com tipagem que impede tradução faltando
├── sw/         service worker do modo offline
└── styles/     tokens, base, texturas e superfícies em relevo
```

O domínio não toca som nem animação: ele emite eventos (`letter-missed`, `round-won`…), e um único serviço os traduz em som, animação e vibração. As regras de lint garantem essas fronteiras, e cores, espaços e durações só podem vir dos tokens. Os detalhes estão no [PLANO.md](PLANO.md).

## Desenvolvimento

Requer Node 22.12 ou mais recente (o CI usa a versão do [`.nvmrc`](.nvmrc)).

```sh
npm install
npx playwright install chromium   # só na primeira vez, para os testes e2e
npm run dev
```

| Script                            | O que faz                                                                 |
| --------------------------------- | ------------------------------------------------------------------------- |
| `npm run dev`                     | Servidor de desenvolvimento em http://localhost:5173                      |
| `npm run build`                   | Build de produção em `dist/`                                              |
| `npm run preview`                 | Gera o build e serve em http://localhost:4173                             |
| `npm run dev:lan` / `preview:lan` | Iguais, mas acessíveis pelo celular na mesma rede                         |
| `npm run check`                   | Checagem de tipos (app, configs e service worker)                         |
| `npm run lint`                    | Prettier, ESLint e Stylelint                                              |
| `npm run format`                  | Corrige a formatação e o que o lint souber corrigir                       |
| `npm test`                        | Testes de unidade (Vitest)                                                |
| `npm run test:e2e`                | Testes ponta a ponta no build (rode `npm run build` antes), na porta 4174 |
| `npm run cf:dev`                  | Roda o build no ambiente local da Cloudflare                              |
| `npm run icons`                   | Regera os ícones do PWA a partir de `public/favicon.svg`                  |
| `npm run cover`                   | Regera a capa deste README (`docs/cover.svg`)                             |

## Deploy

Feito pelo painel da Cloudflare (_Workers & Pages → Create → Import a repository_):

| Campo          | Valor                 |
| -------------- | --------------------- |
| Build command  | `npm run build`       |
| Deploy command | `npx wrangler deploy` |

O [wrangler.jsonc](wrangler.jsonc) serve só os arquivos estáticos de `dist/`, sem código de servidor, no domínio `hangman.soareso.com`. O deploy cria o DNS e o certificado; a zona `soareso.com` precisa estar na mesma conta. O GitHub Actions ([ci.yml](.github/workflows/ci.yml)) apenas verifica tipos, lint, testes e build: ele não publica nada.
