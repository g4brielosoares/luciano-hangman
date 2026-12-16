<script lang="ts">
  import lucianoDead from '../../assets/luciano/dead.webp';
  import lucianoFear from '../../assets/luciano/fear.webp';
  import lucianoLaugh from '../../assets/luciano/laugh.webp';
  import lucianoNeutral from '../../assets/luciano/neutral.webp';
  import { BARREL_SCALE, BLUR_SCALE, FRINGE_SCALE, PIXEL_SCALE, barrelMap } from '../../ui/crt';
  import NightScene from './NightScene.svelte';

  interface Props {
    /** Tentativas restantes: é o estágio do desenho (0 = completo). */
    attemptsLeft: number;
    /** Palavra adivinhada: no modo Luciano Hang, ele ri de alívio. */
    won?: boolean;
    /** Easter egg: a cabeça vira o rosto do Luciano Hang. */
    luciano?: boolean;
  }

  let { attemptsLeft, won = false, luciano = false }: Props = $props();

  /**
   * As 10 partes, uma por erro. Cada dificuldade começa com as que sobram já montadas
   * (Fácil, 9 tentativas: a base; Médio, 8: até o poste; Difícil, 7: até a viga).
   * A viga e a diagonal entram juntas (a diagonal logo depois, como se fosse pregada em seguida).
   */
  const ORDER = [
    'base',
    'post',
    'beam',
    'rope',
    'head',
    'body',
    'armR',
    'armL',
    'legR',
    'legL',
  ] as const;
  type Part = (typeof ORDER)[number];

  interface Plank {
    x: number;
    y: number;
    w: number;
    h: number;
    /** Veios da madeira. */
    grain: string;
    nails: readonly (readonly [number, number])[];
  }

  // Coordenadas no viewBox 220×220. A trave diagonal é desenhada na horizontal e girada.
  const PLANKS = {
    post: { x: 36, y: 16, w: 14, h: 186, grain: 'M41 40v70M45 130v52', nails: [[43, 190]] },
    base: {
      x: 14,
      y: 198,
      w: 128,
      h: 14,
      grain: 'M26 203h44M82 207h48',
      nails: [
        [23, 205],
        [133, 205],
      ],
    },
    beam: {
      x: 28,
      y: 14,
      w: 124,
      h: 13,
      grain: 'M60 18h50M90 23h46',
      nails: [
        [43, 20.5],
        [144, 20.5],
      ],
    },
    // Comprida o bastante para os pregos caírem no meio do poste (x 43) e da viga (y 20,5).
    brace: {
      x: -48,
      y: -5.5,
      w: 96,
      h: 11,
      grain: 'M-30 -1h46',
      nails: [
        [-40, 0],
        [40, 0],
      ],
    },
  } satisfies Record<string, Plank>;

  // Boneco de palito: cada traço é desenhado do começo ao fim quando aparece.
  const STROKES = {
    head: ['M132 58a14 14 0 1 1 0 28a14 14 0 1 1 0-28'],
    body: ['M132 86v52'],
    armR: ['M132 98l22 22'],
    armL: ['M132 98l-22 22'],
    legR: ['M132 138l18 38'],
    legL: ['M132 138l-18 38'],
  } as const;

  const shown = $derived(ORDER.length - attemptsLeft);

  const visible = (part: Part) => ORDER.indexOf(part) < shown;

  // A corda desce até a altura do pescoço, com o nó na ponta. A cabeça é desenhada por cima
  // dela, então a corda passa por trás até o nó.
  const rope = 'M132 27V87';

  /** Tronco e membros, na ordem em que aparecem. */
  const LIMBS = ['body', 'armR', 'armL', 'legR', 'legL'] as const;
  const dead = $derived(attemptsLeft <= 0);
  /** Última tentativa: o rosto de medo, suando e tremendo. */
  const scared = $derived(attemptsLeft === 1 && !won);
  const portrait = $derived(
    dead ? lucianoDead : won ? lucianoLaugh : scared ? lucianoFear : lucianoNeutral,
  );

  /** Lado do viewBox; o filtro de distorção cobre a área inteira. */
  const SIDE = 220;
  const filterId = $props.id();
  const map = barrelMap();
  /** Lado dos blocos da pixelização, em unidades do viewBox. */
  const BLOCK = PIXEL_SCALE * SIDE;
  /** Amostra de 1 unidade no centro de cada bloco: é a cor que o bloco inteiro recebe. */
  const SAMPLE = (BLOCK - 1) / 2;
  const FRINGE = FRINGE_SCALE * SIDE;
</script>

{#snippet plank(p: Plank, show: boolean, transform?: string, late = false)}
  <g class="piece" data-visible={show} data-late={late}>
    <g {transform}>
      <rect class="wood" x={p.x} y={p.y} width={p.w} height={p.h} rx="2.5" />
      <path class="grain" d={p.grain} />
      {#each p.nails as [cx, cy], i (i)}
        <circle class="nail" {cx} {cy} r="2.6" />
      {/each}
    </g>
  </g>
{/snippet}

<!-- Traço do boneco em duas camadas: o contorno embaixo e o interior por cima. -->
{#snippet stroke(part: keyof typeof STROKES, inner = false)}
  {#each STROKES[part] as d, i (i)}
    <path {d} pathLength="1" class={['line', inner && 'inner']} data-visible={visible(part)} />
  {/each}
{/snippet}

<svg class="figure" viewBox="0 0 {SIDE} {SIDE}" aria-hidden="true">
  {#if map}
    <!-- Imagem de TV de tubo (ver ui/crt.ts): pixelização, curvatura do vidro, franjas de cor e
         desfoque. sRGB para não alterar o mapa de deslocamento. -->
    <defs>
      <filter
        id={filterId}
        filterUnits="userSpaceOnUse"
        x="0"
        y="0"
        width={SIDE}
        height={SIDE}
        color-interpolation-filters="sRGB"
      >
        <!-- Pixelização: uma grade de pontos recolhe a cor do centro de cada bloco, e a
             dilatação espalha cada ponto até preencher o bloco. -->
        <feFlood x={SAMPLE} y={SAMPLE} width="1" height="1" result="dot" />
        <feMerge x="0" y="0" width={BLOCK} height={BLOCK} result="cell">
          <feMergeNode in="dot" />
        </feMerge>
        <feTile in="cell" result="grid" />
        <feComposite in="SourceGraphic" in2="grid" operator="in" result="samples" />
        <feMorphology in="samples" operator="dilate" radius={SAMPLE} result="pixels" />
        <feImage
          href={map}
          x="0"
          y="0"
          width={SIDE}
          height={SIDE}
          preserveAspectRatio="none"
          result="map"
        />
        <feDisplacementMap
          in="pixels"
          in2="map"
          scale={BARREL_SCALE * SIDE}
          xChannelSelector="R"
          yChannelSelector="G"
          result="bent"
        />
        <!-- Franjas de cor: cópias vermelha e azul do desenho, deslocadas para os lados,
             aparecem só nas bordas dos traços, como numa TV desalinhada. -->
        <feFlood class="fringe-left" result="left-color" />
        <feComposite in="left-color" in2="bent" operator="in" />
        <feOffset dx={-FRINGE} result="left" />
        <feFlood class="fringe-right" result="right-color" />
        <feComposite in="right-color" in2="bent" operator="in" />
        <feOffset dx={FRINGE} result="right" />
        <feMerge result="fringed">
          <feMergeNode in="left" />
          <feMergeNode in="right" />
          <feMergeNode in="bent" />
        </feMerge>
        <!-- Desfoque leve: o tubo nunca é totalmente nítido. -->
        <feGaussianBlur in="fringed" stdDeviation={BLUR_SCALE * SIDE} />
      </filter>
    </defs>
  {/if}
  <g filter={map ? `url(#${filterId})` : undefined}>
    <!-- Noite de terror: lua, estrelas e cemitério atrás da forca. -->
    <NightScene layer="back" />
    <!-- Estrutura: a ordem dos elementos é a de sobreposição, não a de aparição. -->
    {@render plank(PLANKS.post, visible('post'))}
    {@render plank(PLANKS.base, visible('base'))}
    {@render plank(PLANKS.beam, visible('beam'))}
    {@render plank(PLANKS.brace, visible('beam'), 'translate(71.25 48.75) rotate(-45)', true)}

    <!-- Só a corda e o boneco balançam na derrota. -->
    <g class="hanged" data-dead={dead} data-luciano={luciano}>
      <g class="rope" data-visible={visible('rope')}>
        <path class="rope-edge" d={rope} />
        <path class="rope-core" d={rope} />
        <path class="rope-twist" d={rope} />
      </g>
      <!-- Todos os interiores vêm depois de todos os contornos: as junções se fundem e o
           corpo parece uma peça só, sem a borda de um membro cortando o outro. -->
      {#each LIMBS as part (part)}{@render stroke(part)}{/each}
      {#each LIMBS as part (part)}{@render stroke(part, true)}{/each}
      {#if luciano}
        <!-- A gravata amarela aparece quando o tronco termina de ser desenhado. -->
        <path
          class="tie"
          data-visible={visible('body')}
          d="M128.5 88h7l-1.5 5 3 17-5 6-5-6 3-17z"
        />
      {/if}
      <!-- O nó fica por cima do tronco e da gravata, atado ao pescoço; a cabeça vem depois
           e cobre o alto dele, como se o queixo encostasse na corda. -->
      <g class="knot" data-visible={visible('rope')}>
        <rect class="knot-body" x="126" y="86" width="12" height="12" rx="3" />
        <path class="coil" d="M126 90h12M126 94h12" />
      </g>
      {#if luciano}
        <g class="tremble" data-scared={scared}>
          <image
            class="portrait"
            data-visible={visible('head')}
            href={portrait}
            x="107"
            y="40"
            width="50"
            height="50"
          />
        </g>
      {:else}
        <!-- Miolo da cabeça em silhueta: esconde a corda que passa por trás. -->
        <circle class="head-fill" data-visible={visible('head')} cx="132" cy="72" r="14" />
        {@render stroke('head')}
      {/if}
      {#if visible('head') && !luciano}
        {#if dead}
          <path class="face" d="M123 68l5 5M128 68l-5 5M136 68l5 5M141 68l-5 5" />
        {:else}
          <path class="face" d="M126 71h.01M138 71h.01" />
        {/if}
      {/if}
    </g>
    <!-- Neblina rasteira por cima da base. -->
    <NightScene layer="front" />
  </g>
</svg>

<style>
  .figure {
    inline-size: 100%;
    block-size: 100%;
    overflow: visible;

    /* À noite, sem sombra dura: só o brilho esverdeado do fósforo contorna as silhuetas. */
    filter: var(--crt-glow);
  }

  /* Cores das franjas da imagem de TV, uma de cada lado dos traços. */
  .fringe-left {
    flood-color: var(--crt-fringe-left);
  }

  .fringe-right {
    flood-color: var(--crt-fringe-right);
  }

  /* ── Madeira ─────────────────────────────────────────────────────────── */
  .wood {
    fill: var(--night-wood);
    stroke: var(--color-border);
    stroke-width: 3;
  }

  .grain {
    fill: none;
    stroke: var(--night-grain);
    stroke-width: 1.5;
    stroke-linecap: round;
  }

  .nail {
    fill: var(--night-nail);
    stroke: var(--color-border);
    stroke-width: 1.5;
  }

  /* Cada tábua cai no lugar e os pregos entram logo depois. */
  .piece {
    opacity: 0;
    transform: translateY(-14px);
    transition:
      opacity var(--dur-fast) var(--ease-out),
      transform var(--dur-base) var(--ease-bounce);
  }

  .piece .nail {
    transform: scale(0);
    transform-box: fill-box;
    transform-origin: center;
    transition: transform var(--dur-fast) var(--ease-bounce) var(--dur-base);
  }

  .piece[data-visible='true'] {
    opacity: 1;
    transform: none;
  }

  .piece[data-visible='true'] .nail {
    transform: none;
  }

  /* A diagonal chega depois da viga e os pregos dela, depois dela. */
  .piece[data-late='true'][data-visible='true'] {
    transition-delay: var(--dur-base);
  }

  .piece[data-late='true'][data-visible='true'] .nail {
    transition-delay: calc(var(--dur-base) * 2);
  }

  /* ── Corda ───────────────────────────────────────────────────────────── */
  .rope {
    transform: scaleY(0);
    transform-box: fill-box;
    transform-origin: top;
    transition: transform var(--dur-slow) var(--ease-out);
  }

  .rope[data-visible='true'] {
    transform: none;
  }

  .rope-edge,
  .rope-core,
  .rope-twist {
    fill: none;
  }

  .rope-edge {
    stroke: var(--color-border);
    stroke-width: 9;
  }

  .rope-core,
  .rope-twist {
    stroke-width: 6;
  }

  .rope-core {
    stroke: var(--night-rope);
  }

  .rope-twist {
    stroke: var(--night-rope-dark);
    stroke-dasharray: 2 3;
  }

  /*
   * O nó chega com a corda e não sai mais. Parte do alto (60 = comprimento da corda) e
   * desce com a mesma duração e curva do crescimento dela, então fica sempre na ponta.
   */
  .knot {
    opacity: 0;
    transform: translateY(-60px);
    transition:
      opacity var(--dur-fast) var(--ease-out),
      transform var(--dur-slow) var(--ease-out);
  }

  .knot[data-visible='true'] {
    opacity: 1;
    transform: none;
  }

  .knot-body {
    fill: var(--night-rope);
    stroke: var(--color-border);
    stroke-width: 1.5;
  }

  .coil {
    fill: none;
    stroke: var(--night-rope-dark);
    stroke-width: 1.5;
  }

  /* ── Boneco ──────────────────────────────────────────────────────────── */
  .line,
  .face {
    fill: none;
    stroke: var(--color-border);
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  /* Traço ainda não desenhado fica invisível: a ponta arredondada de um traço
     de comprimento zero apareceria como um ponto solto. */
  .line {
    visibility: hidden;
    stroke-width: 6;
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    transition: stroke-dashoffset var(--dur-slow) var(--ease-out);
  }

  .line[data-visible='true'] {
    visibility: visible;
    stroke-dashoffset: 0;
  }

  /* Olhos vermelhos e acesos na cabeça em silhueta. */
  .face {
    stroke: var(--night-eye);
    stroke-width: 3.5;
    filter: var(--night-eye-glow);
  }

  /* A cabeça é uma silhueta: o miolo é preto e esconde a corda que passa por trás. */
  .head-fill {
    fill: var(--color-border);
    opacity: 0;
    transition: opacity var(--dur-fast) var(--ease-out);
  }

  .head-fill[data-visible='true'] {
    opacity: 1;
  }

  /* Interior do tronco e dos membros: preto no modo normal, o terno verde no Luciano Hang. */
  .inner {
    stroke: var(--color-border);
    stroke-width: 5;
  }

  .hanged[data-luciano='true'] .inner {
    stroke: var(--green-500);
  }

  /* No terno, o contorno engrossa para aparecer em volta do verde. */
  .hanged[data-luciano='true'] .line:not(.inner) {
    stroke-width: 9;
  }

  .tie {
    fill: var(--gold);
    stroke: var(--color-border);
    stroke-width: 1.5;
    stroke-linejoin: round;
    opacity: 0;
    transition: opacity var(--dur-fast) var(--ease-out);
  }

  .tie[data-visible='true'] {
    opacity: 1;
    transition-delay: var(--dur-slow);
  }

  /* Medo: a cabeça treme sem parar na última tentativa. */
  .tremble[data-scared='true'] {
    --dur-tremble: 160ms;
    --ease-tremble: steps(2);

    animation: tremble var(--dur-tremble) var(--ease-tremble) infinite;
  }

  @keyframes tremble {
    0% {
      transform: translate(-0.8px, 0.4px);
    }

    50% {
      transform: translate(0.8px, -0.4px);
    }

    100% {
      transform: translate(-0.4px, -0.6px);
    }
  }

  /* O rosto do easter egg entra com um quique, no lugar do traço da cabeça. */
  .portrait {
    opacity: 0;
    transform: scale(0.3);
    transform-box: fill-box;
    transform-origin: center;
    transition:
      opacity var(--dur-fast) var(--ease-out),
      transform var(--dur-slow) var(--ease-bounce);
  }

  .portrait[data-visible='true'] {
    opacity: 1;
    transform: none;
  }

  /*
   * Derrota: o boneco balança preso na viga; a estrutura fica parada. É um pêndulo: vai de
   * um extremo ao outro e volta (alternate), desacelerando só nas pontas, onde inverte o
   * sentido. O atraso negativo de 1/4 do ciclo faz o balanço começar no centro, já em
   * movimento, em vez de saltar para um dos extremos.
   */
  .hanged[data-dead='true'] {
    transform-box: view-box;
    transform-origin: 132px 27px;
    --sway-swing: calc(var(--dur-sway) / 2);
    --sway-start: calc(var(--dur-sway) / -4);

    animation: sway var(--sway-swing) var(--ease-in-out) var(--sway-start) infinite alternate both;
  }

  @keyframes sway {
    from {
      transform: rotate(-4deg);
    }

    to {
      transform: rotate(4deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .hanged[data-dead='true'],
    .tremble[data-scared='true'] {
      animation: none;
    }
  }
</style>
