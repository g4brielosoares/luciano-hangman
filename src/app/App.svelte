<script lang="ts">
  import { i18n, syncDocumentLanguage } from '../i18n/i18n.svelte';
  import Logo from '../ui/Logo.svelte';
  import Panel from '../ui/Panel.svelte';
  import Screen from '../ui/Screen.svelte';

  syncDocumentLanguage();
</script>

<!-- Provisório até a Fase 3, quando entram as telas do jogo. -->
<Screen>
  <Panel padding="lg">
    <div class="intro">
      <Logo heading />
      <p class="tagline">{i18n.t.home.tagline}</p>
    </div>
  </Panel>
</Screen>

<style>
  .intro {
    display: grid;
    gap: var(--space-2);
    justify-items: center;
    text-align: center;
  }

  .tagline {
    font-size: var(--text-lg);
    font-weight: var(--weight-bold);
  }
</style>
