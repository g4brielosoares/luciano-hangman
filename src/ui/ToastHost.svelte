<script lang="ts">
  import { fly } from 'svelte/transition';
  import { duration } from './motion';
  import { toasts } from './toasts.svelte';

  let host: HTMLDivElement;

  // Popover fica na camada superior do navegador, a mesma do <dialog> modal. Reabrir a
  // cada aviso novo o coloca por cima de qualquer diálogo aberto depois dele.
  $effect(() => {
    if (toasts.items.length === 0) return;
    if (host.matches(':popover-open')) host.hidePopover();
    host.showPopover();
  });
</script>

<div bind:this={host} class="host" popover="manual" role="status" aria-live="polite">
  {#each toasts.items as toast (toast.id)}
    <p class="toast" data-tone={toast.tone} transition:fly={{ y: -16, duration: duration('base') }}>
      {toast.text}
    </p>
  {/each}
</div>

<style>
  .host {
    position: fixed;
    inset: var(--safe-top) var(--safe-right) auto var(--safe-left);

    /* O popover nativo usa fit-content; aqui a faixa ocupa a largura toda e centraliza. */
    inline-size: auto;
    block-size: auto;
    display: grid;
    gap: var(--space-2);
    justify-items: center;
    padding: 0;
    margin: 0;
    overflow: visible;
    pointer-events: none;
    background: none;
    border: 0;
  }

  .toast {
    max-inline-size: var(--measure);
    padding: var(--space-2) var(--space-4);
    font-weight: var(--weight-bold);
    text-align: center;
    background-color: var(--color-surface);
    border: var(--border-thick);
    border-radius: var(--radius-pill);
    box-shadow: var(--shadow-hard-sm);
  }

  [data-tone='danger'] {
    background-color: var(--color-danger-soft);
  }

  [data-tone='highlight'] {
    background-color: var(--color-highlight-soft);
  }
</style>
