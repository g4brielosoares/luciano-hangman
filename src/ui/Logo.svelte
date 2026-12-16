<script lang="ts">
  let {
    size = 'xl',
    heading = false,
    wave = false,
    pun = false,
  }: {
    size?: 'md' | 'xl';
    heading?: boolean;
    /** Na entrada e depois a cada 10 s, as letras afundam e voltam uma a uma, como teclas em onda. */
    wave?: boolean;
    /** Modo Luciano Hang: o "MAN" fica amarelo e separa o trocadilho HANG + MAN. */
    pun?: boolean;
  } = $props();

  // "HANGMAN" é a marca: não é traduzida.
  const NAME = 'HANGMAN';
</script>

<!-- Cada letra é uma peça própria para poder afundar sozinha; o leitor de tela lê o nome inteiro. -->
<svelte:element
  this={heading ? 'h1' : 'div'}
  class="logo"
  data-size={size}
  data-wave={wave}
  aria-label={NAME}
>
  {#each NAME as char, i (i)}
    <span class="char" style:--i={i} data-man={pun && i >= 4} aria-hidden="true">{char}</span>
  {/each}
</svelte:element>

<style>
  .logo {
    display: inline-flex;
    font-size: var(--text-display);
    font-weight: var(--weight-black);
    line-height: var(--leading-tight);
    letter-spacing: var(--tracking-display);
  }

  .logo[data-size='md'] {
    font-size: var(--text-2xl);
  }

  .char {
    display: inline-block;
    color: transparent;
    background-image: var(--texture-stripes);
    background-clip: text;
    filter: var(--extrude-display);
    -webkit-text-stroke: var(--logo-stroke) var(--ink);
    paint-order: stroke fill;
  }

  .char[data-man='true'] {
    background-image: var(--texture-stripes-man);
  }

  /* Uma letra por vez desce até o fundo do relevo e volta; a próxima começa antes.
     A onda se repete a cada --wave-every: o ciclo é longo e o aperto ocupa só o começo dele. */
  .logo[data-wave='true'] .char {
    --wave-every: 10s;

    animation: press var(--wave-every) var(--ease-out) infinite both;
    animation-delay: calc(250ms + var(--i) * 80ms);
  }

  /* Com o ciclo de 10 s: afunda em ~150 ms e volta em ~420 ms. */
  @keyframes press {
    0%,
    4.2%,
    100% {
      transform: none;
      filter: var(--extrude-display);
    }

    1.5% {
      transform: translate(0.08em, 0.08em);
      filter: drop-shadow(0 0 0 var(--ink)) drop-shadow(0 0 0 var(--ink))
        drop-shadow(0 0 0 var(--ink));
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .logo[data-wave='true'] .char {
      animation: none;
    }
  }
</style>
