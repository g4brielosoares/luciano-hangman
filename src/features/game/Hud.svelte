<script lang="ts">
  import type { Session } from '../../domain/types';
  import { i18n } from '../../i18n/i18n.svelte';
  import IconButton from '../../ui/IconButton.svelte';
  import Meter from '../../ui/Meter.svelte';
  import Stat from '../../ui/Stat.svelte';

  interface Props {
    session: Session;
    hints: number;
    attemptsLeft: number;
    onpause: () => void;
  }

  let { session, hints, attemptsLeft, onpause }: Props = $props();

  /** Parte fracionária do saldo de dicas: progresso até a próxima. */
  const hintProgress = $derived((session.hintCents % 100) / 100);
</script>

<div class="hud">
  <IconButton icon="pause" label={i18n.t.game.pause} onclick={onpause} aria-keyshortcuts="Escape" />
  <div class="stats">
    <Stat icon="flame" label={i18n.t.game.streak} value={session.streak} />
    <Stat icon="trophy" label={i18n.t.game.best} value={session.best} />
    <div class="hints">
      <Stat icon="hint" label={i18n.t.game.hints} value={hints} />
      <Meter
        total={1}
        value={hintProgress}
        tone="highlight"
        label={i18n.t.game.hintProgress(Math.round(hintProgress * 100))}
      />
    </div>
  </div>
</div>
<div class="lives">
  <span class="lives-label">{i18n.t.game.attemptsLeft}</span>
  <Meter
    total={session.round.attempts}
    value={attemptsLeft}
    tone={attemptsLeft <= 2 ? 'danger' : 'primary'}
    urgent={attemptsLeft === 1}
    label={i18n.t.game.attemptsLeft}
  />
</div>

<style>
  .hud {
    display: flex;
    gap: var(--space-4);
    align-items: center;
    justify-content: space-between;
  }

  .stats {
    display: flex;
    gap: var(--space-5);
    align-items: flex-start;
  }

  .hints {
    display: grid;
    gap: var(--space-1);
  }

  .lives {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: var(--space-3);
    align-items: center;
  }

  .lives-label {
    font-size: var(--text-sm);
    font-weight: var(--weight-extrabold);
  }
</style>
