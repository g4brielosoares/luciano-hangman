<script lang="ts">
  import type { Snippet } from 'svelte';
  import { i18n } from '../i18n/i18n.svelte';
  import { feedback } from '../services/feedback.svelte';
  import IconButton from './IconButton.svelte';

  interface Props {
    open: boolean;
    title: string;
    /** Esc e o botão de fechar podem fechar o diálogo. */
    dismissible?: boolean;
    /** Chamado só quando o usuário dispensa (Esc ou botão de fechar), não ao fechar por código. */
    ondismiss?: (() => void) | undefined;
    children: Snippet;
    actions?: Snippet | undefined;
  }

  let {
    open = $bindable(),
    title,
    dismissible = true,
    ondismiss,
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

  function dismiss() {
    open = false;
    ondismiss?.();
  }

  // Esc dispara 'cancel'; o fechamento em si fica com o $effect acima.
  function handleCancel(event: Event) {
    event.preventDefault();
    if (!dismissible) return;
    // O botão de fechar já toca o próprio som; o Esc toca o mesmo.
    feedback.ui('back');
    dismiss();
  }
</script>

<dialog
  bind:this={dialog}
  class="dialog texture-dots"
  aria-labelledby={titleId}
  onclose={() => (open = false)}
  oncancel={handleCancel}
>
  <header class="header">
    <h2 id={titleId} class="title">{title}</h2>
    {#if dismissible}
      <IconButton icon="close" label={i18n.t.common.close} onclick={dismiss} />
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

  /* Ações em colunas iguais; empilham quando não cabem lado a lado. */
  .actions {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr));
    gap: var(--space-3);
    margin-block-start: var(--space-6);
  }

  @keyframes pop-in {
    from {
      opacity: 0;
      transform: scale(0.92) translateY(1rem);
    }
  }
</style>
