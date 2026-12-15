<script lang="ts">
  import { i18n } from '../../i18n/i18n.svelte';
  import Button from '../../ui/Button.svelte';
  import Dialog from '../../ui/Dialog.svelte';

  interface Props {
    open: boolean;
    onconfirm: () => void;
  }

  let { open = $bindable(), onconfirm }: Props = $props();
</script>

<Dialog bind:open title={i18n.t.quit.title}>
  <p>{i18n.t.quit.body}</p>
  {#snippet actions()}
    <Button variant="secondary" autofocus onclick={() => (open = false)}>
      {i18n.t.quit.cancel}
    </Button>
    <Button variant="danger" onclick={onconfirm}>{i18n.t.quit.confirm}</Button>
  {/snippet}
</Dialog>
