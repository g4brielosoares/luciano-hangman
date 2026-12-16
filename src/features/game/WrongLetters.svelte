<script lang="ts">
  import type { Letter } from '../../domain/types';
  import { i18n } from '../../i18n/i18n.svelte';

  let { letters }: { letters: readonly Letter[] } = $props();
</script>

<!-- Sem erros, só o aviso; o rótulo aparece junto da primeira letra errada. -->
<div class="wrong">
  {#if letters.length > 0}
    <span class="label" id="wrong-letters-label">{i18n.t.game.wrongLetters}</span>
    <ul class="list" aria-labelledby="wrong-letters-label">
      {#each letters as letter (letter)}
        <li class="letter">{letter}</li>
      {/each}
    </ul>
  {:else}
    <span class="empty">{i18n.t.game.noWrongLetters}</span>
  {/if}
</div>

<style>
  /* Altura de uma linha de letras: o tabuleiro não se mexe quando surge o primeiro erro. */
  .wrong {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    align-items: center;
    justify-content: center;
    min-block-size: var(--space-6);

    /* Compensa a sombra das letras da palavra, que ocupa parte do espaço de cima. */
    padding-block-start: var(--depth-sm);
  }

  .label {
    font-size: var(--text-sm);
    font-weight: var(--weight-extrabold);
  }

  .list {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
    padding: 0;
    margin: 0;
    list-style: none;
  }

  .letter {
    padding: 0 var(--space-2);
    font-weight: var(--weight-black);
    color: var(--color-text-muted);
    text-decoration: line-through var(--border-width) var(--color-strike);
    background-color: var(--color-danger-soft);
    border-radius: var(--radius-sm);
  }

  .empty {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }
</style>
