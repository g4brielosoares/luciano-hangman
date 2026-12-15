<script lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements';
  import { shake } from '../actions/shake';
  import type { KeyState } from './types';

  interface Props extends HTMLButtonAttributes {
    letter: string;
    state?: KeyState;
    /** Texto para leitores de tela (ex.: "K, errada"). */
    label?: string | undefined;
    /** Força o visual pressionado (ex.: enquanto a tecla física está apertada). */
    pressed?: boolean;
    /** Muda de valor para balançar a tecla (letra repetida). */
    wiggle?: number;
  }

  let { letter, state = 'idle', label, pressed = false, wiggle = 0, ...rest }: Props = $props();
</script>

<!-- Teclas usadas seguem clicáveis (aria-disabled) para dar o aviso de letra repetida. -->
<button
  type="button"
  class="raised key"
  data-state={state}
  data-pressed={pressed}
  aria-label={label ?? letter}
  aria-disabled={state !== 'idle'}
  {...rest}
  use:shake={wiggle}
>
  {letter}
</button>

<style>
  .key {
    --raised-depth: var(--depth-sm);

    display: grid;
    place-items: center;
    inline-size: 100%;
    min-block-size: var(--key-size, var(--tap-min));
    padding: 0;
    font-size: var(--text-lg);
    font-weight: var(--weight-extrabold);
    border-radius: var(--radius-sm);
  }

  [data-state='correct'] {
    --raised-fill: var(--color-primary);
  }

  [data-state='wrong'] {
    --raised-fill: var(--color-danger-soft);

    color: var(--color-text-muted);
    text-decoration: line-through var(--border-width) var(--color-danger);
  }

  /* Usada mas não "apagada": o estado precisa continuar legível. */
  .key[aria-disabled='true'] {
    cursor: default;
    opacity: 1;
  }
</style>
