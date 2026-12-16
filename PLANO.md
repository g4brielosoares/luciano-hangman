# HANGMAN Web: plano de implementação

Versão web do jogo da forca em C++ ([g4brielosoares/Hangman](https://github.com/g4brielosoares/Hangman)). A lógica é a mesma, agora com interface visual em estilo arcade claro, feedback sonoro e recorde salvo no navegador.

---

## 1. Requisitos

| Requisito | Como o plano atende |
|---|---|
| Sem autenticação | Não existe conta nem login. Abre e joga. |
| Recorde no `localStorage` | Serviço `storage` tipado e versionado ([§6](#6-persistência-localstorage)) |
| Arcade, claro, verde-claro como cor principal | Paleta menta com tinta verde-escura ([§7.1](#71-paleta)) |
| Texturas | Grão, retícula, scanlines e volume, todos gerados por CSS/SVG ([§7.3](#73-texturas)) |
| Navegação fluida e feedback sonoro | Transições entre telas, atalhos de teclado, sons sintetizados para cada evento ([§8](#8-áudio), [§9](#9-telas-e-navegação)) |
| Moderno e responsivo | Mobile-first, container queries, `dvh`, áreas seguras ([§11](#11-responsividade-e-acessibilidade)) |
| Código limpo e organizado | Camadas separadas, TS estrito e regras garantidas por lint ([§10](#10-padrões-de-código)) |
| Sem banco de dados, tudo no cliente | SPA estática na Cloudflare, sem nenhum servidor de aplicação ([§4.4](#44-deploy-cloudflare)) |
| Uniformidade e componentização | Design tokens, kit de UI único e um só canal de feedback ([§7](#7-direção-visual), [§10](#10-padrões-de-código)) |
| Fonte sans-serif encorpada | Rubik, pesos 600–900 ([§7.2](#72-tipografia)) |
| Interface traduzível | i18n com PT-BR e inglês ([§10.3](#103-internacionalização-i18n)) |

---

## 2. Análise do jogo original

### 2.1 Regras mantidas

| Regra | Original (C++) | Web |
|---|---|---|
| Idiomas das palavras | PT-BR e inglês | Igual |
| Fácil | 9 tentativas, 2 dicas | Igual |
| Médio | 8 tentativas, 1 dica | Igual |
| Difícil | 7 tentativas, 0 dicas | Igual |
| Dica (`?`) | Gasta 1 dica e revela **todas** as ocorrências de uma letra oculta sorteada | Igual. Botão + tecla `?` |
| Sem dicas | "Dicas insuficientes" | Botão desabilitado + aviso sonoro e visual |
| Letra errada | −1 tentativa, entra na lista de incorretas | Igual |
| Letra repetida | "Caractere já inserido", sem penalidade | Igual |
| Vitória | `streak++`, atualiza o maior streak, `dicas += 0.42` se `dicas < 5` | Igual |
| Derrota | `streak = 0`, `dicas += 0.23` se `dicas < 5` | Igual |
| Dicas entre palavras | Acumulam dentro da sessão (só a parte inteira aparece) | Igual: o jogador vê só quantas dicas tem, e o resultado avisa quando ganhou uma inteira |
| Tentativas entre palavras | Reiniciam a cada palavra | Igual |
| Forca | O estágio do desenho é o **número absoluto** de tentativas restantes, então no Difícil o poste e a viga já começam desenhados | Igual, mas o desenho tem 10 partes: cada dificuldade começa com parte da estrutura montada ([§7.5](#75-o-boneco)) |
| Fim de rodada | Mostra a palavra e pergunta "Deseja continuar?" | Diálogo de resultado: **Próxima palavra** (Enter) / **Menu** (Esc) |
| Persistência | `maiorStreak` e `streak` em `dados.txt` | `localStorage`, salvo ao fim de **cada** rodada |
| Interface | Só português | PT-BR e inglês (i18n), trocável a qualquer momento nas Opções. O idioma das palavras acompanha o da interface; trocado no meio de uma palavra, vale a partir da próxima |

### 2.2 Bugs do original que **não** serão portados

Cada um vira um teste de regressão na Fase 1.

1. **Dica + digitar a mesma letra quebra a contagem.** A letra revelada pela dica não entra em `letrasDigitadas`. Se o jogador digita essa letra depois, `revelarLetras` soma as ocorrências de novo em `quantEncontradas`. Em "banana", dica em `a` (+3) e depois digitar `a` (+3) dá 6 = tamanho, e o jogo declara **vitória com B e N ocultos**. Em outros casos o contador passa do tamanho, o `!=` nunca fica falso e a vitória nunca acontece.
   **Correção:** a vitória é calculada pelo estado ("todas as posições reveladas"), não por contador, e a letra da dica entra no conjunto de letras usadas.
2. **Quantidade de palavras fixa no código** (`486`/`409`). Funciona hoje por coincidência; qualquer edição nas listas quebra o sorteio. **Correção:** o tamanho vem da própria lista.
3. **Lista PT com duplicatas:** 486 linhas e só 412 palavras únicas. Algumas saem com o dobro da chance. **Correção:** limpar a lista e criar um teste que falha se houver duplicata.
4. **`berço`, `calçada`, `fumaça` e `guarda-chuva`.** O `ç` ocupa 2 bytes em UTF-8 e não casa com um `char`, então a palavra fica impossível de completar. O hífen exige digitar `-`. **Correção:** comparação sem acento (digitar `C` revela `Ç`), e hífen/espaço já aparecem revelados.
5. **Arquivos com CRLF.** No binário Linux, o `getline` mantém o `\r` no fim da palavra, criando uma posição que nunca é revelada. **Correção:** o parse normaliza as quebras de linha.
6. **Qualquer caractere conta como chute.** Um dígito ou símbolo gasta tentativa. **Correção:** só A–Z é aceito.
7. **Sorteio com reposição.** A mesma palavra pode sair duas vezes seguidas. **Correção:** "saco embaralhado" (shuffle bag), sem repetição até todas as palavras saírem. Aí começa um ciclo novo com a lista inteira (o jogo nunca acaba), sem repetir a última palavra. As já sorteadas ficam salvas por idioma, então não voltam numa visita seguinte.
8. **Progresso só é salvo ao responder "N".** Fechar o terminal perde o streak. **Correção:** salvar ao fim de cada rodada.

---

## 3. Stack

| Camada | Escolha |
|---|---|
| Linguagem | **TypeScript** (modo `strict`) |
| UI | **Svelte 5** (runes) como SPA pura com **Vite**, sem SvelteKit |
| Estilo | **CSS puro com design tokens** (custom properties) + CSS escopado dos componentes |
| Áudio | **Web Audio API** nativa, com sons sintetizados (sem arquivos de áudio) |
| Persistência | `localStorage` |
| i18n | Módulo próprio e tipado + APIs `Intl` do navegador (sem biblioteca) |
| Fonte | **Rubik** variável, self-hosted via `@fontsource-variable/rubik` |
| Testes | **Vitest** (domínio, storage, dados) + **Playwright** (ponta a ponta) |
| Qualidade | ESLint (+ `eslint-plugin-svelte`), Prettier, Stylelint (+ `stylelint-declaration-strict-value`), `svelte-check` |
| Offline / instalável | `vite-plugin-pwa` |
| Deploy | **Cloudflare Workers** só com arquivos estáticos (*static assets*), publicado por você pelo painel da Cloudflare |

**Por que Svelte.** Este é um jogo pequeno, todo no cliente e com muita animação. O Svelte já traz transições (`fly`, `fade`, `crossfade`, `flip`), CSS escopado por componente e estado reativo, sem bibliotecas extras. Isso significa menos dependências, menos código de cola e um bundle pequeno, o que deixa a navegação fluida. React também atenderia, mas precisaria de uma biblioteca de animação e de uma solução de estilos à parte para chegar ao mesmo resultado. Sem SvelteKit porque não há rotas por URL, SSR nem servidor.

**Por que sem Tailwind.** As texturas, sombras duras e efeitos arcade são CSS sob medida. Tokens + CSS escopado + Stylelint garantem a uniformidade sem misturar dois sistemas.

**Por que i18n próprio.** São dois idiomas e algumas dezenas de textos. Um módulo pequeno, tipado pelo TypeScript, já dá autocompletar e erro de compilação quando falta tradução, sem dependência nem etapa extra de build ([§10.3](#103-internacionalização-i18n)).

**Por que Workers, e não Pages.** A Cloudflare recomenda Workers para projetos novos, e é lá que os recursos novos chegam. Um site só de arquivos estáticos não precisa de código de servidor: basta um `wrangler.jsonc` apontando para `dist/`. Pedidos a arquivos estáticos são gratuitos e ilimitados, inclusive no plano free.

---

## 4. Arquitetura

### 4.1 Camadas

```
┌─────────────────────────────────────────────────────────┐
│  features/  (telas e componentes do jogo, em Svelte)     │
│      usa ↓                       usa ↓                   │
│  ui/  (kit de componentes)   stores/  (estado reativo)   │
│                                  usa ↓                   │
│  services/  (storage, áudio, feedback, háptico)          │
│                                  usa ↓                   │
│  domain/  (regras do jogo: TS puro, sem DOM nem Svelte)  │
└─────────────────────────────────────────────────────────┘
```

- **`domain/`** é o "motor": funções puras, determinísticas (RNG injetável) e 100% testáveis. Não importa nada de Svelte nem do DOM; um lint impõe isso.
- **`stores/`** guardam o estado da sessão com runes (`$state`) e chamam o domínio.
- **`services/`** isolam APIs do navegador (localStorage, AudioContext, vibrate).
- **`ui/`** são componentes genéricos e sem regra de jogo (botão, painel, diálogo…).
- **`features/`** montam as telas combinando `ui/` e `stores/`.

### 4.2 Fluxo de feedback (canal único)

O domínio não toca som nem animação: ele **emite eventos**. Um único serviço traduz cada evento em som + animação + vibração. Isso mantém o feedback uniforme e tira efeitos colaterais das regras.

```
tecla/toque → store.play(comando) → domain.play() → { novoEstado, eventos[] }
                                                        │
                                   feedback.dispatch(eventos)
                                     ├─ audio.play('letraCerta', { combo })
                                     ├─ animação (flip, shake, traço do boneco)
                                     └─ haptics.vibrate()   (só celular)
```

### 4.3 Estrutura de pastas

```
src/
├── main.ts
├── app/
│   ├── App.svelte              # monta a tela atual + camadas globais (diálogos, toasts)
│   └── navigation.svelte.ts    # máquina de telas + sincronização com o History API
├── domain/
│   ├── types.ts                # Letter, WordLanguage, DifficultyId, Round, Session, GameEvent…
│   ├── rules.ts                # DIFFICULTIES, recompensas de dica, estágios da forca
│   ├── words.ts                # parse, normalização sem acento, shuffle bag
│   ├── round.ts                # chutar letra, usar dica, status da rodada
│   ├── session.ts              # aplicar resultado: streak, recorde, dicas
│   ├── random.ts               # RNG injetável (seedável nos testes)
│   └── *.test.ts
├── data/words/
│   ├── pt.txt                  # listas em texto simples (fácil de editar): 542 palavras
│   └── en.txt                  #   573 palavras; importadas com `?raw`
├── services/
│   ├── storage.ts              # leitura/escrita tipada, versionada, com fallback
│   ├── audio/
│   │   ├── engine.ts           # AudioContext, master gain, compressor, desbloqueio
│   │   └── sfx.ts              # presets declarativos de cada som
│   ├── feedback.ts             # GameEvent → som + animação + vibração
│   ├── haptics.ts
│   └── pwa.ts                  # registra o service worker (só no build de produção)
├── sw/
│   ├── service-worker.ts       # cache offline: pré-carga do build, rede primeiro na navegação
│   └── manifest.ts             # tipo da lista de pré-carga injetada pelo plugin
├── stores/
│   ├── settings.svelte.ts      # idioma, dificuldade, volume, mudo
│   ├── records.svelte.ts       # recorde e streak (persistidos)
│   └── game.svelte.ts          # sessão e rodada atuais
├── ui/                         # kit de componentes (ver §10.1)
├── features/
│   ├── home/  setup/  game/  result/  pause/  help/
├── actions/                    # comportamentos reutilizáveis: use:shortcut, use:shake…
├── i18n/
│   ├── i18n.svelte.ts          # idioma atual, detecção pelo navegador, t, <html lang>
│   ├── format.ts               # números e plurais via Intl
│   ├── pt-BR.ts                # idioma de referência: define o tipo Messages
│   └── en.ts                   # `satisfies Messages`: tradução faltando não compila
└── styles/
    ├── tokens.css              # cores, tipografia, espaços, raios, sombras, motion
    ├── base.css                # reset + estilos globais mínimos
    ├── textures.css            # texturas reutilizáveis (classes utilitárias)
    └── surfaces.css            # superfície em relevo (.raised) de botões, teclas e cartões
```

### 4.4 Deploy (Cloudflare)

Arquivos na raiz do projeto:

```
wrangler.jsonc                  # configuração do deploy (só arquivos estáticos)
public/_headers                 # cache longo dos assets, sw.js sem cache, cabeçalhos de segurança
public/manifest.webmanifest     # PWA: nome, cores e ícones (instalável)
public/icons/                   # ícones PNG gerados por `npm run icons` (scripts/generate-icons.mjs)
build/precache.ts               # plugin do Vite: gera dist/sw.js com a lista de arquivos do build
tsconfig.sw.json                # tipos do service worker (WebWorker, separado do app)
.github/workflows/ci.yml        # pipeline abaixo
```

```jsonc
// wrangler.jsonc
{
  "name": "hangman",
  "compatibility_date": "2026-12-15",
  "assets": {
    "directory": "./dist",
    "not_found_handling": "single-page-application"
  },
  "routes": [{ "pattern": "hangman.soareso.com", "custom_domain": true }]
}
```

Deploy feito **por você, pelo painel da Cloudflare**, ao fim do desenvolvimento: *Workers & Pages → Import a repository*, com build `npm run build` e deploy `npx wrangler deploy`. O projeto não tem script de deploy.

- Não há código de servidor: a Cloudflare só entrega os arquivos de `dist/`.
- `public/_headers` marca `/assets/*` como `Cache-Control: public, max-age=31536000, immutable`. São os arquivos com hash no nome, que mudam de nome a cada versão. `sw.js` e o manifesto vão com `no-cache`, para a versão nova chegar logo; todas as respostas levam `nosniff`, `Referrer-Policy` e `Permissions-Policy`.
- **Offline (PWA):** o service worker baixa na instalação todos os arquivos do build, menos as fontes de outros alfabetos (guardadas no primeiro uso). A navegação vai à rede primeiro e, sem conexão, abre o app guardado; os demais arquivos saem do cache. A versão do cache é um hash do conteúdo do build, e as antigas são apagadas ao ativar.
- O GitHub Actions só verifica: `check` → `lint` → `test` → `build` → `test:e2e`. Ele não publica nada.

---

## 5. Domínio

Esboço da API (nomes finais podem mudar na implementação):

```ts
// rules.ts
export const DIFFICULTIES = {
  easy:   { attempts: 9, hints: 2 },
  medium: { attempts: 8, hints: 1 },
  hard:   { attempts: 7, hints: 0 },
} as const satisfies Record<DifficultyId, DifficultyRules>;

// Dicas guardadas em CENTÉSIMOS (inteiro) para evitar erro de ponto flutuante:
// 1.42 dica = 142.
export const HINT_REWARD_CENTS = { won: 42, lost: 23 } as const;
export const HINT_REWARD_LIMIT_CENTS = 500; // só ganha se tiver menos de 5 dicas
export const MAX_ATTEMPTS = 9;              // estágios da forca: 9 → 0

// types.ts
type Command = { type: 'guess'; letter: Letter } | { type: 'hint' };

type GameEvent =
  | { type: 'letter-revealed'; letter: Letter; positions: number[] }
  | { type: 'letter-missed'; letter: Letter; attemptsLeft: number }
  | { type: 'letter-repeated'; letter: Letter }
  | { type: 'hint-used'; letter: Letter; positions: number[] }
  | { type: 'hint-unavailable' }
  | { type: 'round-won'; streak: number; newRecord: boolean }
  | { type: 'round-lost'; word: string };

interface Round {
  word: string;            // forma exibida:     "AVIÃO"
  key: string;             // forma comparável:  "AVIAO"
  guessed: ReadonlySet<Letter>;
  wrong: readonly Letter[];
  attemptsLeft: number;
  status: 'playing' | 'won' | 'lost';
}

// round.ts / session.ts: puras, retornam estado novo + eventos
function play(session: Session, command: Command, rng: Rng): { session: Session; events: GameEvent[] };
```

Detalhes:

- **Normalização:** `key = word.normalize('NFD').replace(/\p{Diacritic}/gu, '').toUpperCase()`. Caracteres que não são letra (hífen, espaço) já começam revelados e não contam para a vitória.
- **Vitória** = todas as posições com letra estão reveladas (derivado do estado, nunca de contador).
- **Dica** sorteia uma letra entre as ainda ocultas, revela todas as ocorrências e marca a letra como usada. Se a dica completa a palavra, é vitória, como no original.
- **Shuffle bag** por idioma: embaralha (Fisher–Yates), consome até acabar e reembaralha evitando que a última palavra repita na virada.

---

## 6. Persistência (`localStorage`)

Uma única chave versionada:

```ts
// chave: "hangman:v1"
interface SaveData {
  version: 1;
  records: Record<DifficultyId, { best: number; streak: number }>;
  settings: {
    locale: Locale;              // idioma da interface e das palavras: 'pt-BR' | 'en'
    difficulty: DifficultyId;
    volume: number;              // 0–1
    muted: boolean;
  };
  activeSession?: SerializedSession; // rodada em andamento, retomada ao reabrir (decisão 2, §14)
  wordBags?: Partial<Record<WordLanguage, { used: string[]; last?: string }>>; // sorteadas no ciclo atual
}
```

- `load()` valida o formato. Se o JSON estiver corrompido ou de outra versão, usa valores padrão (e migra quando houver `v2`).
- Todo acesso fica em `try/catch`, porque o `localStorage` pode falhar (modo privado, cota cheia). Nesse caso o jogo continua funcionando, só não salva.
- Salva ao fim de cada rodada, a cada palavra sorteada e ao mudar configurações.
- `wordBags` guarda as palavras já usadas no ciclo de cada idioma. Palavras que saírem da lista numa atualização são ignoradas; as novas entram como ainda não usadas.

---

## 7. Direção visual

**Conceito: "fliperama à luz do dia".** Um gabinete arcade pintado em menta: bordas grossas em tinta verde-escura, sombras duras deslocadas (sem desfoque), botões com volume que afundam ao toque e uma tela de TV de tubo clara (1:1, contorno abaulado e leve distorção de barril) onde fica o boneco. Moderno na tipografia e no espaçamento, arcade nos detalhes.

### 7.1 Paleta

Valores iniciais, a ajustar na Fase 2:

| Token | Cor | Uso |
|---|---|---|
| `--green-50` | `#F2FCF5` | Fundo da página |
| `--green-100` | `#DDF8E6` | Superfícies secundárias |
| `--green-200` | `#B8F0CC` | Teclas neutras, retícula |
| `--green-300` | `#86E5A9` | Hover, destaques suaves |
| **`--green-400`** | **`#54D98A`** | **Cor principal**: botões primários, letras certas |
| `--green-500` | `#2FBF6C` | Estado pressionado |
| `--green-700` | `#1A7D45` | Ícones e detalhes |
| `--ink` | `#0D2618` | Texto, bordas, sombras duras |
| `--danger` | `#FF5C5C` | Letra errada, perigo |
| `--gold` | `#FFC93C` | Dica, novo recorde |
| `--paper` | `#FFFFFF` | Painéis |

**Regra de contraste:** o verde-claro é usado como **preenchimento**, nunca como cor de texto sobre fundo claro. Texto sobre verde usa `--ink`, que dá contraste bem acima do mínimo AA.

### 7.2 Tipografia

- **Rubik** variável (300–900), self-hosted. Sans-serif de cantos levemente arredondados, que combina com botões arcade "gordinhos" e cobre todos os acentos do PT-BR.
- Pesos: 900 para o logo e os títulos, 800 para letras da palavra e teclas, 600–700 para texto corrido. Nada abaixo de 600.
- Escala fluida com `clamp()` em tokens (`--text-sm` … `--text-display`).
- **Logo "HANGMAN":** Rubik 900, contorno em tinta (`-webkit-text-stroke` + `paint-order`), extrusão 3D com `text-shadow` empilhado e listras diagonais dentro das letras (`background-clip: text`).

### 7.3 Texturas

Todas geradas por CSS/SVG inline: nenhuma imagem para baixar, nítidas em qualquer densidade de tela, e definidas uma vez em `textures.css`.

| Textura | Onde | Técnica |
|---|---|---|
| **Grão de papel** | Fundo da página | SVG `feTurbulence` em data-URI, opacidade ~6%, `mix-blend-mode: multiply`, num pseudo-elemento fixo (sem custo de repintura) |
| **Retícula (halftone)** | Laterais do fundo, como a arte lateral de um gabinete | `radial-gradient` repetido em `--green-200`, com máscara que esmaece em direção ao centro |
| **Scanlines + vinheta** | "Tela" do boneco | `repeating-linear-gradient` de 3px a ~4% + `radial-gradient` de vinheta + reflexo diagonal sutil |
| **Volume** | Botões e teclas | Gradiente vertical (topo mais claro), brilho especular no topo, borda de 3px em tinta, sombra dura `0 5px 0 var(--ink)` que vira `0 1px 0` ao pressionar (com `translateY`) |
| **Grade de pontos** | Interior dos painéis | `radial-gradient` bem leve |
| **Listras** | Logo, faixa "NOVO RECORDE" | `repeating-linear-gradient` diagonal |

### 7.4 Movimento

- Só `transform` e `opacity` são animados (60 fps).
- Durações e curvas vêm de tokens: `--dur-fast: 120ms`, `--dur-base: 220ms`, `--dur-slow: 420ms`, `--ease-out`, `--ease-bounce`.
- **Letra certa:** o bloco vira (flip em X), com atraso escalonado entre as ocorrências.
- **Letra errada:** a tela do boneco treme, a tecla fica vermelha e riscada, e a nova parte do boneco é "desenhada" (animação de `stroke-dashoffset`).
- **Dica:** o bloco revelado brilha em dourado com faíscas.
- **Letra repetida:** a tecla balança + toast "Letra já usada".
- **Vidas:** cada erro racha um coração, que fica cinza e abre uma fresta igual em cima e embaixo (as metades se afastam em paralelo). **Última vida:** o coração que sobra bate.
- **Vitória:** confete de quadradinhos (canvas leve) atrás do resultado. **Derrota:** só o boneco (com a corda) balança, a estrutura fica parada e a tela perde saturação.
- **Troca de tela:** `fly` + `fade` direcionais (avançar desliza para a esquerda, voltar para a direita).
- **`prefers-reduced-motion`:** remove tremor, confete e flips; mantém só fades curtos.

### 7.5 O boneco

SVG ilustrado: a estrutura é feita de **tábuas de madeira pregadas** (caem no lugar e os pregos entram logo depois), com **corda** trançada que desce até a altura do pescoço (quando a cabeça aparece, a corda para no topo dela, como se passasse por trás; o **nó** aparece na ponta da corda, some enquanto só há a cabeça e volta atado ao pescoço junto com o tronco), e o **boneco de palito** com traço um pouco mais fino; cada membro aparece sozinho. Tudo com contorno em `--ink` e sombra dura (mesma linguagem dos botões).

São 10 partes, exibidas conforme as **tentativas restantes** (o estágio continua sendo o número absoluto de tentativas, como no original). Como há mais partes que tentativas, cada dificuldade já começa com as primeiras montadas: Fácil (9) com a base, Médio (8) com base e poste, Difícil (7) com base, poste, viga e diagonal.

| Restantes | Desenho |
|---|---|
| 10 | vazio (nenhuma dificuldade começa aqui) |
| 9 | tábua da base |
| 8 | + poste |
| 7 | + viga e mão-francesa (tábua diagonal), pregadas em sequência |
| 6 | + corda até a altura do pescoço, com o nó na ponta |
| 5 | + cabeça (o nó some) |
| 4 | + tronco (o nó volta, atado ao pescoço) |
| 3 | + braço direito |
| 2 | + braço esquerdo |
| 1 | + perna direita |
| 0 | + perna esquerda, olhos em X |

---

## 8. Áudio

Sons **sintetizados** com Web Audio API, em estilo chiptune (ondas quadrada, triangular e dente-de-serra com envelopes). Isso dá latência mínima, nenhum arquivo para baixar e sons coerentes com o tema arcade.

**Engine (`services/audio/engine.ts`)**
- Um `AudioContext`, desbloqueado no primeiro toque ou tecla (política de autoplay dos navegadores).
- Cadeia: `voz → master gain → DynamicsCompressor → saída` (evita estouro quando sons se sobrepõem).
- Variação aleatória de afinação de ±2% em cada disparo, para não cansar com a repetição.
- Limite de disparos por som (throttle) para chutes muito rápidos.
- Volume e mudo vêm do store `settings` e são persistidos.

**Presets (`services/audio/sfx.ts`)**: objetos declarativos (notas, forma de onda, envelope), um por evento:

| Evento | Som |
|---|---|
| Foco/navegação em menu | *blip* curto e agudo |
| Confirmar | dois tons subindo |
| Voltar | dois tons descendo |
| Letra certa | arpejo subindo, uma nota por ocorrência; o tom sobe a cada acerto seguido (combo) |
| Letra errada | *buzz* descendente (dente-de-serra) + vibração de 40 ms |
| Letra repetida | "toc" abafado (triangular, grave) |
| Dica usada | brilho (arpejo rápido e agudo) |
| Sem dicas | bip duplo grave |
| Última tentativa | pulso grave curto, tipo batimento |
| Vitória | jingle de 4–5 notas |
| Derrota | "wah-wah" descendente com vibrato |
| Novo recorde | fanfarra mais longa + brilho |

**Uniformidade:** o componente `Button` toca os sons de foco e confirmação sozinho, então qualquer botão do app soa igual sem código extra.

---

## 9. Telas e navegação

### 9.1 Fluxo

```
TÍTULO ──Jogar──▶ NOVO JOGO ──Começar──▶ JOGO ──fim da rodada──▶ [RESULTADO]
  ▲                  │                     │                         │
  └──────Esc─────────┘                  Esc/≡ ▶ [PAUSA]    Próxima ◀─┤ (volta ao JOGO)
  ▲                                         │                         │
  └──────────────── Menu / Desistir ────────┴──────────── Menu ◀──────┘

[ ] = diálogo sobre a tela atual, não uma tela nova
[OPÇÕES] e [COMO JOGAR] abrem tanto no TÍTULO quanto na PAUSA
```

- **Título:** logo, "PRESSIONE START" piscando, maior recorde, botões **Jogar**, **Como jogar** e **Opções**. Se houver uma rodada salva, **Continuar** aparece como primeiro botão. Enter = primeiro botão.
- **Novo jogo:** o original tinha duas telas (idioma, depois dificuldade). Aqui é **uma tela só**, só com a dificuldade: cada cartão mostra vidas (coração), dicas (lâmpada) e recorde (troféu) do nível, com os mesmos ícones do jogo. O idioma das palavras é o da interface e só muda nas Opções. A última dificuldade vem pré-selecionada, então quem volta joga com um Enter.
- **Jogo:** HUD (pausa, vidas em corações, sequência, recorde e dicas), boneco na tela de tubo, palavra, letras erradas e teclado virtual com o botão de dica. No celular em pé: todos os blocos (barra do topo, corações, tela, palavra, letras erradas e teclado) separados pelo mesmo espaço, igual também às margens de cima e de baixo; as sombras duras são descontadas para o espaço visível ficar igual. A tela do boneco cresce para ocupar a altura que sobra (fica mais alta que larga quando a largura é o limite). O rótulo "Erradas" só aparece com o primeiro erro; antes, só o aviso. Em telas largas ou deitadas: boneco à esquerda, palavra e teclado à direita, tudo centralizado na vertical.
- **Resultado** (diálogo): VOCÊ GANHOU! / VOCÊ PERDEU!, a palavra completa, streak atualizado, faixa "NOVO RECORDE!", e "+1 dica" quando a recompensa completou uma dica inteira. **Próxima palavra** (Enter) / **Menu** (Esc).
- **Pausa** (diálogo): Continuar / Opções / Desistir, todos no mesmo botão 3D (Desistir em vermelho). Desistir pede confirmação, conta como derrota e zera o streak.
- **Opções** (diálogo, ícone de engrenagem): idioma (PT-BR | EN), que vale para a interface e para as palavras, volume e mudo. A troca de idioma é instantânea e fica salva; a palavra em jogo não muda, a próxima já vem no idioma novo.
- **Como jogar** (diálogo): regras em poucas linhas, com as teclas.

A navegação usa estado (sem rotas de URL), mas cada troca de tela faz `history.pushState`. Assim o botão "voltar" do navegador e do Android funciona como Esc.

### 9.2 Controles

| Tecla | Ação |
|---|---|
| `A`–`Z` | Chutar letra (ignorado com Ctrl/Alt/Meta) |
| `?` | Usar dica (como no original) |
| `Enter` | Confirmar / próxima palavra |
| `Esc` | Voltar / pausar |
| Setas | Mover o foco em menus, grupos de opção e no teclado virtual |

No toque, tudo funciona pelo teclado virtual e pelos botões, com alvos de no mínimo 44×44 px.

### 9.3 Layout do jogo

**Celular (retrato):** o teclado fica embaixo, na zona do polegar.

```
┌───────────────────────────────┐
│ [≡]   SEQ 3   REC 15   DICA 1 │  HUD
│ VIDAS ▮▮▮▮▮▯▯▯     dica ▰▰▱▱  │
│ ╔═══════════════════════════╗ │
│ ║   ,____,                  ║ │  "tela" CRT clara
│ ║   |    |                  ║ │  com o boneco (SVG)
│ ║   |    @                  ║ │
│ ║   |   /|                  ║ │
│ ╚═══════════════════════════╝ │
│     [A][ ][ ][A][ ][A]        │  palavra
│     ERRADAS: K  W  Z          │
│ [Q][W][E][R][T][Y][U][I][O][P]│
│  [A][S][D][F][G][H][J][K][L]  │  teclado virtual
│ [ DICA ][Z][X][C][V][B][N][M] │
└───────────────────────────────┘
```

**Desktop / tablet deitado:** duas colunas.

```
┌────────────────────────────────────────────────────────────┐
│ HANGMAN                 SEQ 3 · REC 15 · DICA 1 ▰▰▱▱  [≡]  │
├──────────────────────────────┬─────────────────────────────┤
│ ╔══════════════════════════╗ │   [A][ ][ ][A][ ][A]        │
│ ║                          ║ │   ERRADAS: K  W  Z          │
│ ║       boneco (SVG)       ║ │                             │
│ ║                          ║ │   teclado virtual           │
│ ╚══════════════════════════╝ │                             │
│ VIDAS ▮▮▮▮▮▯▯▯               │   [ DICA ? ]                │
└──────────────────────────────┴─────────────────────────────┘
```

---

## 10. Padrões de código

### 10.1 Kit de UI (`ui/`)

Componentes genéricos, sem regra de jogo, reutilizados em todas as telas:

| Componente | Responsabilidade |
|---|---|
| `Button` | Variantes `primary` / `secondary` / `ghost` / `danger`, tamanhos `md` / `lg`, ícone opcional, atalho exibido (ex.: `ENTER`). Toca os sons de foco e confirmação. |
| `IconButton` | Botão quadrado só com ícone e `aria-label` obrigatório |
| `KeyCap` | Tecla 3D com estados `idle` / `correct` / `wrong` / `disabled`. Usada no teclado virtual **e** para mostrar atalhos. |
| `LetterTile` | Bloco de letra com estados `hidden` / `revealed` / `hinted` / `missed` (palavra revelada na derrota); a escondida é o verso do bloco: mesmo 3D, listrado como o logo, e vira para mostrar a letra |
| `Panel` | Superfície com borda, sombra dura e textura (`dots` / `plain`) |
| `CrtScreen` | Tela de TV de tubo 1:1: contorno abaulado (máscara + borda do mesmo path), scanlines, vinheta e reflexo; o desenho dentro recebe a distorção de barril de `ui/crt.ts` |
| `OptionGroup` + `OptionCard` | Grupo de rádio acessível, navegável por setas |
| `Hearts` | Vidas em corações; os perdidos aparecem rachados e cinzas |
| `IconCount` | Ícone + número, com o texto completo para leitores de tela (cartões de dificuldade) |
| `Stat` | Ícone + rótulo + valor, com contagem animada |
| `Badge` | Selos como "NOVO RECORDE" |
| `Dialog` | Modal com foco preso, Esc fecha e devolve o foco |
| `Toast` | Mensagem curta e passageira |
| `Icon` | Todos os ícones SVG num lugar só |
| `Screen` | Moldura de tela: regiões de layout e transição de entrada/saída |
| `Logo` | Letreiro "HANGMAN" |

Componentes do jogo (`features/game/`): `Hud`, `HangmanFigure`, `WordDisplay`, `WrongLetters`, `VirtualKeyboard`, `HintButton`. Eles só combinam peças do kit.

Comportamentos reutilizáveis viram **actions** do Svelte: `use:shortcut` (atalhos de teclado), `use:shake`, `use:focusTrap`.

### 10.2 Convenções

- **Nomes:** componentes em `PascalCase.svelte`, módulos em `camelCase.ts`, stores em `*.svelte.ts`, testes ao lado do arquivo (`*.test.ts`).
- **Props tipadas** com `$props()` e interfaces exportadas. Variantes são uniões de strings (`'primary' | 'secondary'`), nunca booleanos soltos (`isPrimary`).
- **Textos:** nenhuma string visível escrita direto em componente; tudo vem do módulo i18n ([§10.3](#103-internacionalização-i18n)).
- **Estilo:** nenhum valor literal de cor, espaçamento, raio, sombra ou duração fora de `tokens.css`.
- **Domínio puro:** `domain/` não importa Svelte, DOM nem `services/`.
- **Efeitos:** som, vibração e animação de evento só passam por `feedback.ts`.

### 10.3 Internacionalização (i18n)

- **Idiomas:** PT-BR (referência) e EN. Um idioma só: o da **interface** decide o das **palavras** (`wordLanguageFor`), e ele só é trocado nas Opções.
- **Primeira visita:** os dois seguem o navegador (`navigator.languages` começando com `pt` → PT-BR; qualquer outro → EN). Depois valem as escolhas salvas.
- **Troca** em Opções, instantânea, sem recarregar.
- **Nomes de idioma** aparecem na própria língua ("Português", "English"), qualquer que seja a interface.
- **"HANGMAN"** é a marca e não é traduzido.
- **O domínio não tem texto.** Ele emite eventos (`round-lost`, `hint-unavailable`…) e a interface escolhe a mensagem no idioma atual.
- **`<html lang>`** e o título da aba acompanham o idioma, para leitores de tela pronunciarem certo.
- **Números** com `Intl.NumberFormat`. Plurais com uma função simples de singular/plural: o `Intl.PluralRules` trata o zero como singular em português e geraria "0 dica".

Formato dos dicionários:

```ts
// i18n/pt-BR.ts: idioma de referência; o tipo Messages sai dele
export const ptBR = {
  home:   { play: 'Jogar', continue: 'Continuar', howToPlay: 'Como jogar', options: 'Opções' },
  game:   { hint: 'Dica', wrong: 'Erradas', repeated: (l: string) => `Você já tentou ${l}` },
  result: { won: 'VOCÊ GANHOU!', lost: 'VOCÊ PERDEU!', wordWas: (w: string) => `A palavra era ${w}` },
  // …
};
export type Messages = typeof ptBR;

// i18n/en.ts
export const en = {
  home:   { play: 'Play', continue: 'Continue', howToPlay: 'How to play', options: 'Options' },
  // …
} satisfies Messages; // tradução faltando ou chave a mais = erro de compilação
```

Nos componentes, o acesso é tipado, com autocompletar, e reage à troca de idioma: `{i18n.t.result.won}`, `{i18n.t.result.wordWas(word)}`.

### 10.4 Como isso é garantido

| Regra | Ferramenta |
|---|---|
| Formatação | Prettier (+ `prettier-plugin-svelte`) |
| Tipos | TS `strict` + `svelte-check` |
| Domínio sem DOM/Svelte | ESLint `no-restricted-imports` em `domain/**` |
| Só tokens no CSS | Stylelint + `stylelint-declaration-strict-value` (cor, `margin`, `padding`, `gap`, `border-radius`, `box-shadow`, `transition`) |
| Traduções completas | `satisfies Messages`: chave faltando ou sobrando em `en.ts` não compila |
| Tudo acima em cada PR | GitHub Actions: `check`, `lint`, `test`, `build`, `test:e2e` |

---

## 11. Responsividade e acessibilidade

**Responsividade**
- Mobile-first, com breakpoints em tokens; o layout troca para duas colunas em telas largas ou deitadas.
- Altura com `100dvh` e `env(safe-area-inset-*)`, para não brigar com a barra do navegador nem com o notch.
- **Container queries** no `WordDisplay`: os blocos encolhem para caber palavras longas (até 12 caracteres, `guarda-chuva`) em 320 px de largura.
- O teclado virtual ocupa a largura toda no celular e tem largura máxima no desktop.

**Acessibilidade**
- `aria-live="polite"` anuncia letras reveladas, erros e o resultado.
- O foco vai para o elemento principal a cada troca de tela; os diálogos prendem e devolvem o foco.
- Anel de foco visível e no estilo arcade (contorno grosso + seta "▶" piscando nos menus).
- Contraste AA em todo texto ([§7.1](#71-paleta)).
- `lang` do `<html>` acompanha o idioma da interface.
- Teclas do teclado virtual com `aria-pressed` / `aria-disabled` e rótulo do estado ("K, errada").
- `prefers-reduced-motion` respeitado ([§7.4](#74-movimento)).

---

## 12. Testes

| Nível | O que cobre |
|---|---|
| **Unidade (Vitest)**: domínio | Cada regra de [§2.1](#21-regras-mantidas): valores das dificuldades; dica revela todas as ocorrências; dica sem saldo; erro desconta tentativa; repetida não penaliza; vitória e derrota; streak e recorde; recompensa de dica e limite de 5; estágios da forca; normalização de acentos; hífen pré-revelado; shuffle bag sem repetição. RNG com semente para resultados determinísticos. |
| **Regressão** | Um teste por bug de [§2.2](#22-bugs-do-original-que-não-serão-portados), por exemplo: "dica em `a` + digitar `a` em BANANA **não** dá vitória". |
| **Dados** | Listas sem duplicatas, só letras/hífen e tamanho mínimo de 3. |
| **Storage** | JSON corrompido usa o padrão; versão desconhecida; `localStorage` indisponível. |
| **i18n** | Nenhum texto vazio nos dois idiomas; detecção do idioma do navegador; números formatados por idioma. |
| **Ponta a ponta (Playwright)** | Partida completa com palavra fixada por semente de teste: vencer, ver o recorde, recarregar e o recorde continuar lá. Partida só com teclado. Partida em viewport de celular só com toque. Fechar no meio da rodada e retomá-la ao reabrir. Trocar o idioma, recarregar, o idioma continuar o escolhido e a palavra seguinte vir nele. |

---

## 13. Fases de implementação

Cada fase termina com algo que funciona e com critérios de aceite verificáveis.

### Fase 0: Fundação
- Projeto Vite + Svelte 5 + TS estrito, ESLint, Prettier, Stylelint, Vitest e Playwright configurados.
- Scripts `dev`, `build`, `check`, `lint`, `test`, `test:e2e` (sem script de deploy: ele é feito pelo painel da Cloudflare).
- Repositório git local, `wrangler.jsonc`, workflow de verificação do GitHub Actions e README.

**Aceite:** `check`, `lint`, `test`, `build` e `test:e2e` passam localmente; `wrangler deploy --dry-run` valida a configuração.

### Fase 1: Domínio (porte da lógica)
- `types`, `rules`, `random`, `words`, `round`, `session`.
- Listas limpas: PT sem duplicatas e quebras de linha normalizadas.
- Testes de regras, regressão e dados.

**Aceite:** todas as regras de §2.1 e todos os bugs de §2.2 cobertos por testes verdes; `domain/` sem nenhum import de UI.

### Fase 2: Design system
- `tokens.css`, `base.css`, `textures.css`, fonte self-hosted.
- Módulo i18n com os dicionários PT-BR e EN.
- Todos os componentes de `ui/` com todos os estados.
- Vitrine só de desenvolvimento (`?ui`) mostrando cada componente em cada estado, para conferir a uniformidade de uma vez.

**Aceite:** Stylelint sem violação de tokens; vitrine conferida em 360 px e 1440 px.

### Fase 3: Telas, navegação e persistência
- Stores (`settings`, `records`, `game`) e `storage`.
- Navegação por estado + History API.
- Telas Título, Novo jogo e Jogo, e diálogos Resultado, Pausa, Opções e Como jogar.
- Teclado físico e virtual.
- Rodada em andamento salva e retomada.

**Aceite:** partida completa jogável só com teclado e só com toque; recorde, configurações e rodada em andamento sobrevivem ao recarregar; a interface troca de idioma sem recarregar; o botão "voltar" do navegador funciona.

### Fase 4: Áudio e feedback
- `audio/engine`, `audio/sfx`, `feedback`, `haptics`.
- Todas as animações de §7.4 e o desenho animado do boneco.
- Controles de volume e mudo.

**Aceite:** todo `GameEvent` tem som + resposta visual; mudo persiste; sem estouro de som com chutes rápidos; `prefers-reduced-motion` respeitado.

### Fase 5: Polimento e entrega
- Ajuste fino de responsividade (320 px a ultrawide, retrato e paisagem).
- Revisão de acessibilidade e testes Playwright.
- PWA (offline + instalável) e cabeçalhos de cache.
- Opcional: domínio próprio apontado para o Worker na Cloudflare.

**Aceite:** Lighthouse ≥ 95 em Performance, Acessibilidade, Boas práticas e SEO; jogo funciona offline depois da primeira visita; testes e2e verdes.

**Resultado (15/12/2026):**
- Lighthouse no build servido pelo `wrangler dev`: celular 99 / 100 / 100 / 100 e desktop 100 / 100 / 100 / 100 (Performance / Acessibilidade / Boas práticas / SEO).
- Offline coberto por teste e2e (`e2e/pwa.spec.ts`): primeira visita, sem rede, recarregar e jogar.
- Acessibilidade: varredura axe (WCAG 2.1 A e AA) em todas as telas e diálogos (`e2e/a11y.spec.ts`), sem violações.
- Responsividade: de 320 × 568 a 2560 × 1080, em pé e deitado, a partida cabe sem rolagem. No celular deitado bem baixo (altura < 24rem), letras e teclas ficam menores (teclas com 32 px, acima do mínimo de 24 px da WCAG) e o HUD fica numa linha. Telas de menu podem rolar um pouco em aparelhos muito baixos.
- Domínio próprio: `hangman.soareso.com`, configurado como Custom Domain no `wrangler.jsonc` (o deploy cria o DNS e o certificado). O HTML tem o endereço canônico e as tags Open Graph com esse domínio.

---

## 14. Decisões tomadas

Aprovadas em 15/12/2026.

1. **Recorde por dificuldade.** O original tinha um só, e um streak feito no Fácil valia igual a um no Difícil. Agora cada dificuldade tem o seu recorde e o seu streak ([§6](#6-persistência-localstorage)); a tela de título mostra o maior dos três.
2. **Rodada salva e retomada.** Na web, fechar a aba é a saída normal, e recarregar antes de perder protegeria o streak. A rodada em andamento é salva a cada jogada e **retomada** ao reabrir. **Desistir** pelo menu conta como derrota, com confirmação.
3. **Acentos restaurados na lista PT** (`árvore`, `avião`, `maçã`). A comparação ignora acento, então a dificuldade não muda e a palavra revelada sai escrita certo.
4. **Título HANGMAN e interface com i18n.** A interface tem PT-BR e EN, começa no idioma do navegador e pode ser trocada em Opções ([§10.3](#103-internacionalização-i18n)). O idioma das palavras acompanha o da interface.
5. **Deploy na Cloudflare**, como Worker só com arquivos estáticos, publicado por você pelo painel da Cloudflare ao fim do desenvolvimento. Repositório só local por enquanto ([§4.4](#44-deploy-cloudflare)).
