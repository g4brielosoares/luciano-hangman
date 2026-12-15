<script lang="ts">
  import type { Session } from '../../domain/types';
  import { formatHintCents } from '../../i18n/format';
  import { i18n } from '../../i18n/i18n.svelte';
  import Badge from '../../ui/Badge.svelte';
  import Button from '../../ui/Button.svelte';
  import Confetti from '../../ui/Confetti.svelte';
  import Dialog from '../../ui/Dialog.svelte';
  import type { RoundOutcome } from './types';
  import WordDisplay from './WordDisplay.svelte';

  interface Props {
    open: boolean;
    session: Session;
    outcome: RoundOutcome;
    onnext: () => void;
    onmenu: () => void;
  }

  let { open = $bindable(), session, outcome, onnext, onmenu }: Props = $props();
  const won = $derived(outcome.type === 'round-won');
</script>

<Dialog bind:open title={won ? i18n.t.result.won : i18n.t.result.lost} ondismiss={onmenu}>
  <!-- Dentro do diálogo: fica acima do fundo escuro. -->
  {#if open && won}<Confetti />{/if}
  <div class="result" data-won={won}>
    <p class="label">{i18n.t.result.wordWas}</p>
    <div class="word"><WordDisplay round={session.round} /></div>
    <div class="badges">
      {#if outcome.type === 'round-won' && outcome.newRecord}
        <Badge icon="trophy">{i18n.t.result.newRecord}</Badge>
      {/if}
      <Badge tone={won ? 'primary' : 'danger'} icon="flame">
        {i18n.t.result.streak(session.streak)}
      </Badge>
      {#if outcome.hintRewardCents > 0}
        <Badge tone="primary" icon="hint">
          {i18n.t.result.hintReward(formatHintCents(i18n.locale, outcome.hintRewardCents))}
        </Badge>
      {/if}
    </div>
  </div>
  {#snippet actions()}
    <Button variant="secondary" shortcut="Esc" sound="back" onclick={onmenu}>
      {i18n.t.result.menu}
    </Button>
    <!-- Primeiro foco: Enter vai para a próxima palavra. -->
    <Button icon="play" shortcut="Enter" autofocus onclick={onnext}>{i18n.t.result.next}</Button>
  {/snippet}
</Dialog>

<style>
  .result {
    display: grid;
    gap: var(--space-4);
    justify-items: center;
  }

  .label {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  .word {
    container-type: inline-size;
    inline-size: 100%;
  }

  .badges {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    justify-content: center;
  }
</style>
