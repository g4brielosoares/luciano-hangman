<script lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements';
  import { feedback } from '../services/feedback.svelte';
  import Icon from './Icon.svelte';
  import type { IconName } from './icons';
  import type { Variant } from './variants';

  interface Props extends HTMLButtonAttributes {
    icon: IconName;
    /** Nome da ação: vira aria-label e dica ao passar o mouse. Obrigatório. */
    label: string;
    variant?: Exclude<Variant, 'ghost'>;
  }

  let {
    icon,
    label,
    variant = 'secondary',
    type = 'button',
    onclick,
    onfocus,
    ...rest
  }: Props = $props();

  function handleClick(event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }) {
    feedback.ui(icon === 'close' || icon === 'back' ? 'back' : 'confirm');
    onclick?.(event);
  }

  function handleFocus(event: FocusEvent & { currentTarget: EventTarget & HTMLButtonElement }) {
    if (event.currentTarget.matches(':focus-visible')) feedback.ui('navigate');
    onfocus?.(event);
  }
</script>

<button
  {type}
  class="raised icon-button"
  data-variant={variant}
  aria-label={label}
  title={label}
  {...rest}
  onclick={handleClick}
  onfocus={handleFocus}
>
  <Icon name={icon} />
</button>

<style>
  /* Quadrado fixo: numa linha flex apertada (título longo de diálogo) ele não encolhe. */
  .icon-button {
    flex-shrink: 0;
    display: inline-grid;
    place-items: center;
    inline-size: var(--tap-min);
    block-size: var(--tap-min);
    padding: 0;
    font-size: var(--text-lg);
  }

  [data-variant='primary'] {
    --raised-fill: var(--color-primary);
  }

  [data-variant='secondary'] {
    --raised-fill: var(--color-surface);
    --raised-fill-hover: var(--green-100);
  }

  [data-variant='highlight'] {
    --raised-fill: var(--color-highlight);
  }

  [data-variant='danger'] {
    --raised-fill: var(--color-danger);
  }
</style>
