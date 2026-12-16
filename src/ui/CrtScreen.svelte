<script lang="ts">
  import type { Snippet } from 'svelte';
  import { BARREL_SCALE, CRT_SCREEN_MASK, CRT_SCREEN_PATH, barrelMap } from './crt';

  interface Props {
    /** Conteúdo da tela, que é quadrada (1:1). O tamanho vem de --crt-size. */
    children: Snippet;
  }

  let { children }: Props = $props();

  /** Linhas de varredura da tela inteira, como numa TV de verdade (número fixo de linhas). */
  const SCANLINES = 120;
  const PERIOD = 100 / SCANLINES;
  /** Margem desenhada além da tela: a curvatura puxa os cantos de fora para dentro. */
  const BLEED = 10;
  const filterId = $props.id();
  const map = barrelMap();
</script>

<!-- Só a tela de tubo: o vidro é recortado pelo contorno abaulado, que também vira a borda. -->
<div class="crt">
  <div class="glass texture-crt" style:mask-image={CRT_SCREEN_MASK}>
    {@render children()}
    <!-- Linhas de varredura entortadas pela mesma curvatura do vidro que a ilustração. -->
    <svg class="scanlines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <pattern id="{filterId}-lines" width="100" height={PERIOD} patternUnits="userSpaceOnUse">
          <rect class="line" width="100" height={PERIOD / 2} />
        </pattern>
        {#if map}
          <filter
            id="{filterId}-bend"
            filterUnits="userSpaceOnUse"
            x={-BLEED}
            y={-BLEED}
            width={100 + BLEED * 2}
            height={100 + BLEED * 2}
            color-interpolation-filters="sRGB"
          >
            <feImage
              href={map}
              x="0"
              y="0"
              width="100"
              height="100"
              preserveAspectRatio="none"
              result="map"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale={BARREL_SCALE * 100}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        {/if}
      </defs>
      <rect
        x={-BLEED}
        y={-BLEED}
        width={100 + BLEED * 2}
        height={100 + BLEED * 2}
        fill="url(#{filterId}-lines)"
        filter={map ? `url(#${filterId}-bend)` : undefined}
      />
    </svg>
  </div>
  <svg class="edge" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <path d={CRT_SCREEN_PATH} vector-effect="non-scaling-stroke" />
  </svg>
</div>

<style>
  /*
   * A sombra dura acompanha o contorno do tubo, não um retângulo. Quadrada por padrão;
   * --crt-block-size deixa a tela mais alta para ocupar uma área sobrando.
   */
  .crt {
    position: relative;
    inline-size: var(--crt-size, 16rem);
    block-size: var(--crt-block-size, auto);
    aspect-ratio: 1;
    filter: drop-shadow(0 var(--depth-lg) 0 var(--ink));
  }

  .glass {
    position: absolute;
    inset: 0;
    padding: var(--crt-inset);

    /* --crt-screen troca a cor do vidro (a tela da forca é noturna). */
    background-color: var(--crt-screen, var(--color-surface-sunken));
    box-shadow: var(--shadow-screen);
    mask-size: 100% 100%;
    mask-repeat: no-repeat;
  }

  .scanlines {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    pointer-events: none;
  }

  .line {
    fill: var(--crt-scanline);
  }

  .edge {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    overflow: visible;
    pointer-events: none;
  }

  .edge path {
    fill: none;
    stroke: var(--color-border);
    stroke-width: var(--border-width);
    stroke-linejoin: round;
  }
</style>
