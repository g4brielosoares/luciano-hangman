<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    /** "center" para telas de menu; "fill" para o jogo, que ocupa toda a altura. */
    layout?: 'center' | 'fill';
    header?: Snippet | undefined;
    children: Snippet;
    footer?: Snippet | undefined;
  }

  let { layout = 'center', header, children, footer }: Props = $props();
</script>

<div class="screen" data-layout={layout}>
  {#if header}<header class="header">{@render header()}</header>{/if}
  <main class="main">{@render children()}</main>
  {#if footer}<footer class="footer">{@render footer()}</footer>{/if}
</div>

<style>
  .screen {
    display: grid;
    grid-template-rows: auto 1fr auto;
    gap: var(--space-4);
    inline-size: 100%;
    max-inline-size: var(--content-max);
    min-block-size: 100dvh;
    padding: var(--safe-top) var(--safe-right) var(--safe-bottom) var(--safe-left);
    margin-inline: auto;
  }

  /* Linhas fixas: sem cabeçalho, o conteúdo continua na linha flexível do meio. */
  .header {
    grid-row: 1;
  }

  .main {
    grid-row: 2;
    display: grid;
    min-block-size: 0;
  }

  .footer {
    grid-row: 3;
  }

  /* Sem rodapé, a linha vazia não soma mais um espaço embaixo. */
  .screen:not(:has(> .footer)) {
    grid-template-rows: auto 1fr;
  }

  [data-layout='center'] .main {
    place-items: center;
  }
</style>
