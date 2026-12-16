<script lang="ts">
  import face from '../../assets/luciano/laugh.webp';

  interface Props {
    /** Lado do rosto em px; 0 desliga (os cliques não mostram nada). */
    size: number;
  }

  let { size }: Props = $props();

  /** Lado do desenho; o tamanho visível vem da escala. */
  const MAX = 71;
  /** Quanto cada rosto fica na tela (a animação em CSS tem a mesma duração). */
  const POP_MS = 700;

  /** Rostos na tela: cada clique ou toque faz um surgir no lugar e sumir. */
  let pops = $state<{ id: number; x: number; y: number; scale: number }[]>([]);
  let nextPop = 0;

  let layer = $state<HTMLDivElement>();

  // Os modais (<dialog>) ficam na camada superior do navegador, acima de qualquer z-index.
  // Os rostos entram nessa camada como popover e voltam ao topo sempre que um modal abre.
  $effect(() => {
    const el = layer;
    if (!el) return;
    el.showPopover();
    const raise = new MutationObserver(() => {
      if (!el.matches(':popover-open')) return;
      el.hidePopover();
      el.showPopover();
    });
    raise.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
    return () => raise.disconnect();
  });

  /**
   * Ouvido no 'click' da janela: o clique no título já foi contado (o handler dele roda
   * antes, no caminho de subida), então o tamanho lido aqui inclui este clique.
   */
  function pop(event: MouseEvent) {
    // Enter ou espaço num botão também geram 'click', sem posição: só ponteiro conta.
    if (size <= 0 || event.detail === 0) return;
    const item = { id: ++nextPop, x: event.clientX, y: event.clientY, scale: size / MAX };
    pops = [...pops, item];
    setTimeout(() => (pops = pops.filter((p) => p.id !== item.id)), POP_MS);
  }
</script>

<svelte:window onclick={pop} />

{#if pops.length > 0}
  <!-- Decorativo: o clique atravessa o rosto e chega ao que estiver embaixo. -->
  <div bind:this={layer} class="layer" popover="manual" aria-hidden="true">
    {#each pops as item (item.id)}
      <div class="at" style:translate="{item.x}px {item.y}px">
        <img class="face" src={face} alt="" width={MAX} height={MAX} style:--size={item.scale} />
      </div>
    {/each}
  </div>
{/if}

<style>
  /* Desfaz o visual padrão de popover (centralizado, com borda e fundo). */
  .layer {
    position: fixed;
    inset: 0 auto auto 0;
    padding: 0;
    margin: 0;
    overflow: visible;
    pointer-events: none;
    background: none;
    border: 0;
  }

  .at {
    position: fixed;
    inset-block-start: 0;
    inset-inline-start: 0;
  }

  /* O ponto do clique é o centro do rosto: ele salta no lugar e some. */
  .face {
    --dur-pop: 700ms;

    display: block;
    max-inline-size: none;
    translate: -50% -50%;
    animation: pop var(--dur-pop) var(--ease-out) both;
  }

  @keyframes pop {
    0% {
      opacity: 0;
      scale: calc(var(--size) * 0.3);
    }

    25% {
      opacity: 1;
      scale: var(--size);
    }

    70% {
      opacity: 1;
    }

    100% {
      opacity: 0;
      scale: var(--size);
    }
  }

  /* Sem animação: o rosto só aparece e some no mesmo lugar. */
  @media (prefers-reduced-motion: reduce) {
    .face {
      animation: none;
      scale: var(--size);
    }
  }
</style>
