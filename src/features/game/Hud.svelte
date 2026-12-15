<script lang="ts">
  import type { Session } from '../../domain/types';
  import { i18n } from '../../i18n/i18n.svelte';
  import Hearts from '../../ui/Hearts.svelte';
  import IconButton from '../../ui/IconButton.svelte';
  import Stat from '../../ui/Stat.svelte';

  interface Props {
    session: Session;
    hints: number;
    attemptsLeft: number;
    onpause: () => void;
  }

  let { session, hints, attemptsLeft, onpause }: Props = $props();
  const total = $derived(session.round.attempts);
</script>

<div class="hud">
  <div class="pause">
    <IconButton
      icon="pause"
      label={i18n.t.game.pause}
      onclick={onpause}
      aria-keyshortcuts="Escape"
    />
  </div>
  <div class="lives">
    <Hearts {total} value={attemptsLeft} label={i18n.t.game.lives(attemptsLeft, total)} />
  </div>
  <div class="stats">
    <Stat icon="flame" label={i18n.t.game.streak} value={session.streak} />
    <Stat icon="trophy" label={i18n.t.game.best} value={session.best} />
    <Stat icon="hint" label={i18n.t.game.hints} value={hints} />
  </div>
</div>

<style>
  /* Estreito: pausa e números em cima, vidas embaixo. Largo: tudo numa linha. */
  .hud {
    display: grid;
    grid-template-areas:
      'pause stats'
      'lives lives';
    grid-template-columns: auto 1fr;
    gap: var(--space-4);
    align-items: center;
  }

  /* O respiro embaixo compensa a sombra do botão: o espaço até os corações fica igual. */
  .pause {
    grid-area: pause;
    padding-block-end: var(--depth-md);
  }

  .lives {
    --heart-size: var(--space-6);

    grid-area: lives;
  }

  .stats {
    display: flex;
    grid-area: stats;
    gap: var(--space-5);
    justify-content: flex-end;
  }

  @media (width >= 48rem), (orientation: landscape) and (height < 32rem) {
    .hud {
      grid-template-areas: 'pause lives stats';
      grid-template-columns: 1fr auto 1fr;
    }
  }

  /* Corações maiores só com altura de sobra (no celular deitado eles quebrariam a linha). */
  @media (width >= 48rem) and (height >= 32rem) {
    .lives {
      --heart-size: var(--space-8);
    }
  }
</style>
