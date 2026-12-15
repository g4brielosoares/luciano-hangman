<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLButtonAttributes } from 'svelte/elements';
  import Icon from './Icon.svelte';
  import type { IconName } from './icons';
  import { feedback } from '../services/feedback.svelte';
  import { focusOnMount } from '../actions/focus';
  import Kbd from './Kbd.svelte';
  import type { Variant } from './variants';

  interface Props extends HTMLButtonAttributes {
    variant?: Variant;
    size?: 'md' | 'lg';
    icon?: IconName | undefined;
    /** Tecla de atalho exibida dentro do botão (ex.: "Enter"). */
    shortcut?: string | undefined;
    block?: boolean;
    /** Som do clique. Padrão: 'back' para o ícone de voltar, 'confirm' para o resto. */
    sound?: 'confirm' | 'back' | 'none';
    children: Snippet;
  }

  let {
    variant = 'primary',
    size = 'md',
    icon,
    shortcut,
    block = false,
    type = 'button',
    sound = icon === 'back' ? 'back' : 'confirm',
    children,
    onclick,
    onfocus,
    ...rest
  }: Props = $props();

  function handleClick(event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }) {
    if (sound !== 'none' && event.currentTarget.getAttribute('aria-disabled') !== 'true') {
      feedback.ui(sound);
    }
    onclick?.(event);
  }

  function handleFocus(event: FocusEvent & { currentTarget: EventTarget & HTMLButtonElement }) {
    if (event.currentTarget.matches(':focus-visible')) feedback.ui('navigate');
    onfocus?.(event);
  }
</script>

<button
  {type}
  class={['button', variant !== 'ghost' && 'raised']}
  data-variant={variant}
  data-size={size}
  data-block={block}
  {...rest}
  use:focusOnMount={rest.autofocus === true}
  onclick={handleClick}
  onfocus={handleFocus}
>
  {#if icon}<Icon name={icon} />{/if}
  <span class="label">{@render children()}</span>
  {#if shortcut}<span class="shortcut"><Kbd>{shortcut}</Kbd></span>{/if}
</button>

<style>
  .button {
    display: inline-flex;
    gap: var(--space-2);
    align-items: center;
    justify-content: center;
    min-block-size: var(--tap-min);
    padding: var(--space-2) var(--space-5);
    font-size: var(--text-md);
    font-weight: var(--weight-extrabold);
    line-height: var(--leading-snug);
    text-align: center;
  }

  .button[data-size='lg'] {
    padding: var(--space-3) var(--space-8);
    font-size: var(--text-xl);
    font-weight: var(--weight-black);
    border-radius: var(--radius-lg);
  }

  .button[data-block='true'] {
    inline-size: 100%;
  }

  [data-variant='primary'] {
    --raised-fill: var(--color-primary);
    --raised-fill-hover: var(--green-300);
  }

  [data-variant='secondary'] {
    --raised-fill: var(--color-surface);
    --raised-fill-hover: var(--green-100);
  }

  [data-variant='highlight'] {
    --raised-fill: var(--color-highlight);
    --raised-fill-hover: var(--gold-soft);
  }

  [data-variant='danger'] {
    --raised-fill: var(--color-danger);
    --raised-fill-hover: var(--danger-soft);
  }

  [data-variant='ghost'] {
    background: none;
    border: var(--border-width) solid transparent;
    border-radius: var(--radius-md);
    transition: background-color var(--dur-base) var(--ease-out);
  }

  [data-variant='ghost']:hover {
    background-color: var(--color-surface-sunken);
  }

  .shortcut {
    display: none;
  }

  /* Atalhos só fazem sentido com teclado físico (telas com mouse/trackpad). */
  @media (hover: hover) and (pointer: fine) {
    .shortcut {
      display: inline-flex;
    }
  }
</style>
