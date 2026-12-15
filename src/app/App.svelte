<script lang="ts">
  import { fade, fly } from 'svelte/transition';
  import GameScreen from '../features/game/GameScreen.svelte';
  import HelpDialog from '../features/help/HelpDialog.svelte';
  import HomeScreen from '../features/home/HomeScreen.svelte';
  import OptionsDialog from '../features/options/OptionsDialog.svelte';
  import SetupScreen from '../features/setup/SetupScreen.svelte';
  import { syncDocumentLanguage } from '../i18n/i18n.svelte';
  import '../stores/settings.svelte';
  import { duration } from '../ui/motion';
  import ToastHost from '../ui/ToastHost.svelte';
  import { connectAudio } from './audio-sync.svelte';
  import { navigation, type Overlay } from './navigation.svelte';

  syncDocumentLanguage();
  connectAudio();

  const SCREENS = { home: HomeScreen, setup: SetupScreen, game: GameScreen };
  const Current = $derived(SCREENS[navigation.screen]);

  /** Liga um diálogo global ao estado de navegação. */
  function overlayBinding(overlay: Overlay) {
    return [
      () => navigation.overlay === overlay,
      (open: boolean) => {
        if (!open && navigation.overlay === overlay) navigation.close();
      },
    ] as const;
  }

  const [optionsOpen, setOptionsOpen] = overlayBinding('options');
  const [helpOpen, setHelpOpen] = overlayBinding('help');
</script>

<div class="stage">
  {#key navigation.screen}
    <div
      class="slide"
      in:fly={{ x: 48 * navigation.direction, duration: duration('base') }}
      out:fade={{ duration: duration('fast') }}
    >
      <Current />
    </div>
  {/key}
</div>

<OptionsDialog bind:open={optionsOpen, setOptionsOpen} />
<HelpDialog bind:open={helpOpen, setHelpOpen} />
<ToastHost />

<style>
  /* Telas que entram e saem ocupam a mesma célula: sem pulo de layout. */
  .stage {
    display: grid;
  }

  .slide {
    grid-area: 1 / 1;
    min-inline-size: 0;
  }
</style>
