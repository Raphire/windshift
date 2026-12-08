<script>
  import Lock from '@lucide/svelte/icons/lock';
  import X from '@lucide/svelte/icons/x';
  let {
    locked = false,
    lockedClass = 'w-8 h-8 flex items-center justify-center flex-shrink-0',
    lockedColor = 'var(--ds-text-subtlest)',
    removeClass = 'p-1 rounded flex-shrink-0',
    removeStyle = '',
    removeTitle,
    onremove = () => {}
  } = $props();
</script>

{#if locked}
  <div class={lockedClass}>
    <Lock class="w-4 h-4" />
  </div>
{:else}
  <button onclick={(event) => onremove(event)} class={removeClass} style={removeStyle} title={removeTitle}>
    <X class="w-4 h-4" />
  </button>
{/if}
