<script lang="ts">
  import type { Snippet } from 'svelte';
  import { CRT_SCREEN_MASK, CRT_SCREEN_PATH } from './crt';

  interface Props {
    /** Conteúdo da tela, que é quadrada (1:1). O tamanho vem de --crt-size. */
    children: Snippet;
  }

  let { children }: Props = $props();
</script>

<!-- Só a tela de tubo: o vidro é recortado pelo contorno abaulado, que também vira a borda. -->
<div class="crt">
  <div class="glass texture-crt" style:mask-image={CRT_SCREEN_MASK}>{@render children()}</div>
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
    background-color: var(--color-surface-sunken);
    box-shadow: var(--shadow-screen);
    mask-size: 100% 100%;
    mask-repeat: no-repeat;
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
