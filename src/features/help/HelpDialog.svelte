<script lang="ts">
  import { i18n } from '../../i18n/i18n.svelte';
  import Dialog from '../../ui/Dialog.svelte';
  import Kbd from '../../ui/Kbd.svelte';

  let { open = $bindable() }: { open: boolean } = $props();
  const t = $derived(i18n.t.help);
</script>

<Dialog bind:open title={t.title}>
  <div class="help">
    <p class="goal">{t.goal}</p>
    <ul class="rules">
      {#each t.rules as rule (rule)}<li>{rule}</li>{/each}
    </ul>
    <h3 class="keys-title">{t.keysTitle}</h3>
    <dl class="keys">
      <dt><Kbd>A</Kbd>–<Kbd>Z</Kbd></dt>
      <dd>{t.keys.letters}</dd>
      <dt><Kbd>?</Kbd></dt>
      <dd>{t.keys.hint}</dd>
      <dt><Kbd>Enter</Kbd></dt>
      <dd>{t.keys.enter}</dd>
      <dt><Kbd>Esc</Kbd></dt>
      <dd>{t.keys.esc}</dd>
      <dt><Kbd>←</Kbd><Kbd>→</Kbd></dt>
      <dd>{t.keys.arrows}</dd>
    </dl>
  </div>
</Dialog>

<style>
  .help {
    display: grid;
    gap: var(--space-4);
    max-inline-size: var(--measure);
  }

  .goal {
    font-size: var(--text-lg);
    font-weight: var(--weight-bold);
    line-height: var(--leading-snug);
  }

  .rules {
    display: grid;
    gap: var(--space-2);
    padding-inline-start: var(--space-5);
    margin: 0;
  }

  .keys-title {
    font-size: var(--text-lg);
  }

  .keys {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: var(--space-3) var(--space-4);
    align-items: center;
    margin: 0;
  }

  dt {
    display: flex;
    gap: var(--space-1);
    align-items: center;
  }

  dd {
    margin: 0;
  }
</style>
