<script lang="ts">
  import type { Snippet } from 'svelte';
  import { i18n } from '../i18n/i18n.svelte';
  import IconButton from './IconButton.svelte';

  interface Props {
    open: boolean;
    title: string;
    /** Esc e o botão de fechar podem fechar o diálogo. */
    dismissible?: boolean;
    onclose?: (() => void) | undefined;
    children: Snippet;
    actions?: Snippet | undefined;
  }

  let {
    open = $bindable(),
    title,
    dismissible = true,
    onclose,
    children,
    actions,
  }: Props = $props();

  const titleId = $props.id();
  let dialog: HTMLDialogElement;

  // <dialog> nativo: prende o foco, fecha com Esc e devolve o foco ao sair.
  $effect(() => {
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  });

  function handleClose() {
    open = false;
    onclose?.();
  }

  function handleCancel(event: Event) {
    if (!dismissible) event.preventDefault();
  }
</script>

<dialog
  bind:this={dialog}
  class="dialog texture-dots"
  aria-labelledby={titleId}
  onclose={handleClose}
  oncancel={handleCancel}
>
  <header class="header">
    <h2 id={titleId} class="title">{title}</h2>
    {#if dismissible}
      <IconButton icon="close" label={i18n.t.common.close} onclick={() => (open = false)} />
    {/if}
  </header>
  <div class="body">{@render children()}</div>
  {#if actions}<footer class="actions">{@render actions()}</footer>{/if}
</dialog>

<style>
  .dialog {
    inline-size: min(30rem, 100% - var(--space-8));
    max-block-size: min(40rem, 100dvh - var(--space-8));
    padding: var(--space-6);
    color: var(--color-text);
    background-color: var(--color-surface);
    border: var(--border-thick);
    border-radius: var(--radius-xl);
    box-shadow: var(--shadow-hard-lg);
  }

  .dialog[open] {
    animation: pop-in var(--dur-base) var(--ease-bounce);
  }

  .dialog::backdrop {
    background-color: var(--color-backdrop);
    backdrop-filter: blur(2px);
  }

  .header {
    display: flex;
    gap: var(--space-4);
    align-items: center;
    justify-content: space-between;
    margin-block-end: var(--space-4);
  }

  .title {
    font-size: var(--text-2xl);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    justify-content: flex-end;
    margin-block-start: var(--space-6);
  }

  @keyframes pop-in {
    from {
      opacity: 0;
      transform: scale(0.92) translateY(1rem);
    }
  }
</style>
