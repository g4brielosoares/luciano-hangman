<script lang="ts">
  let { size = 'xl', heading = false }: { size?: 'md' | 'xl'; heading?: boolean } = $props();
</script>

<!-- "HANGMAN" é a marca: não é traduzida. -->
<svelte:element this={heading ? 'h1' : 'div'} class="logo" data-size={size}>HANGMAN</svelte:element>

<style>
  .logo {
    display: inline-block;
    font-size: var(--text-display);
    font-weight: var(--weight-black);
    line-height: var(--leading-tight);
    letter-spacing: var(--tracking-display);
    color: transparent;
    background-image: var(--texture-stripes);
    background-clip: text;
    filter: var(--extrude-display);
    -webkit-text-stroke: var(--logo-stroke) var(--ink);
    paint-order: stroke fill;
  }

  .logo[data-size='md'] {
    font-size: var(--text-2xl);
  }
</style>
