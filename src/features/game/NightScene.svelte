<svelte:options namespace="svg" />

<script lang="ts">
  /**
   * Cenário noturno de terror atrás (e na frente) da forca, no viewBox 220×220 da ilustração.
   * `back`: lua, estrelas, morcegos, morro com lápides e neblina do fundo.
   * `front`: neblina rasteira que passa por cima da base da forca.
   * Tudo some aos poucos nas bordas, para emendar no vidro escuro sem linha de corte.
   */
  interface Props {
    layer: 'back' | 'front';
  }

  let { layer }: Props = $props();

  const id = $props.id();

  /** Estrelas: quadradinhos, como pixels acesos, longe da lua. */
  const STARS = [
    [16, 38],
    [64, 40],
    [92, 30],
    [24, 96],
    [66, 120],
    [168, 24],
    [210, 112],
    [204, 158],
    [12, 152],
    [74, 166],
  ] as const;

  /** Morcego centrado em (0, 0): asas recortadas e duas orelhas. */
  const BAT =
    'M0 1l-1.5-2.5-.5 1.5-2-1.5q-2-1.5-6-.5 2 1 2 3-2-1-4 0 2 .5 3 2.5 2-1.5 4-1 1-1.5 3-.5 ' +
    '1 .5 2 1.5 1-1 2-1.5 2-1 3 .5 2-2 4-1.5 1-2 3-2.5-2-1-4 0 0-2 2-3-4-1-6 .5l-2 1.5-.5-1.5z';
</script>

{#if layer === 'back'}
  <defs>
    <radialGradient id="{id}-halo">
      <stop offset="0.5" class="halo" />
      <stop offset="1" class="halo" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="{id}-fog">
      <stop offset="0" class="fog" />
      <stop offset="1" class="fog" stop-opacity="0" />
    </radialGradient>
    <!-- O chão some nas laterais e embaixo, dentro da escuridão. -->
    <radialGradient id="{id}-fade" cx="0.5" cy="0.9" r="0.5">
      <stop offset="0.35" stop-color="white" />
      <stop offset="0.95" stop-color="black" />
    </radialGradient>
    <mask id="{id}-ground" maskUnits="userSpaceOnUse" x="0" y="0" width="220" height="220">
      <rect width="220" height="220" fill="url(#{id}-fade)" />
    </mask>
  </defs>

  <!-- Lua cheia atrás do boneco: ele vira uma silhueta contra ela. -->
  <circle cx="134" cy="94" r="86" fill="url(#{id}-halo)" />
  <circle class="moon" cx="134" cy="94" r="56" />
  <circle class="crater" cx="112" cy="70" r="7" />
  <circle class="crater" cx="160" cy="118" r="9" />
  <circle class="crater" cx="158" cy="64" r="4" />
  <circle class="crater" cx="104" cy="122" r="3.5" />

  {#each STARS as [x, y], i (i)}
    <rect class="star" x={x - 0.9} y={y - 0.9} width="1.8" height="1.8" />
  {/each}

  <path class="bat" d={BAT} transform="translate(190 36) scale(1.1)" />
  <path class="bat" d={BAT} transform="translate(206 54) scale(0.75) rotate(-8)" />

  <g mask="url(#{id}-ground)">
    <path class="hill" d="M0 194C40 182 84 190 122 186S186 172 220 180V220H0Z" />
  </g>
  <!-- Lápides e uma cruz no morro, à direita da forca. -->
  <path class="stone" d="M156 192v-13a6.5 6.5 0 0 1 13 0v13z" />
  <path class="stone" d="M192 186v-9a5 5 0 0 1 10 0v9z" />
  <path class="stone" d="M176.5 190v-21h4v6h6v4h-6v11z" />
  <ellipse cx="150" cy="192" rx="70" ry="10" fill="url(#{id}-fog)" />
{:else}
  <defs>
    <radialGradient id="{id}-mist">
      <stop offset="0" class="fog" />
      <stop offset="1" class="fog" stop-opacity="0" />
    </radialGradient>
  </defs>
  <ellipse cx="110" cy="204" rx="104" ry="14" fill="url(#{id}-mist)" />
{/if}

<style>
  .halo {
    stop-color: var(--night-halo);
  }

  .fog {
    stop-color: var(--night-fog);
  }

  .moon {
    fill: var(--night-moon);
  }

  .crater {
    fill: var(--night-moon-shade);
  }

  .star {
    fill: var(--night-star);
  }

  .bat {
    fill: var(--color-border);
  }

  .hill {
    fill: var(--night-hill);
  }

  .stone {
    fill: var(--night-stone);
  }
</style>
