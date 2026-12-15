<script lang="ts">
  import { i18n } from '../../i18n/i18n.svelte';
  import Button from '../../ui/Button.svelte';
  import Dialog from '../../ui/Dialog.svelte';

  interface Props {
    open: boolean;
    onoptions: () => void;
    onquit: () => void;
  }

  let { open = $bindable(), onoptions, onquit }: Props = $props();
</script>

<Dialog bind:open title={i18n.t.pause.title}>
  <div class="menu">
    <Button size="lg" icon="play" block autofocus onclick={() => (open = false)}>
      {i18n.t.pause.resume}
    </Button>
    <Button variant="secondary" icon="options" block onclick={onoptions}>
      {i18n.t.pause.options}
    </Button>
    <Button variant="danger" icon="close" block onclick={onquit}>{i18n.t.pause.quit}</Button>
  </div>
</Dialog>

<style>
  .menu {
    display: grid;
    gap: var(--space-3);
  }
</style>
