<script>
  import { confirmDialog } from '../composables/useConfirm.js';
  import ConfirmDialog from './ConfirmDialog.svelte';
</script>

<ConfirmDialog
  show={$confirmDialog.show}
  title={$confirmDialog.title}
  message={$confirmDialog.message}
  confirmText={$confirmDialog.confirmText}
  cancelText={$confirmDialog.cancelText}
  variant={$confirmDialog.variant}
  icon={$confirmDialog.icon}
  checkboxLabel={$confirmDialog.checkboxLabel}
  checkboxHint={$confirmDialog.checkboxHint}
  checkboxChecked={$confirmDialog.checkboxChecked}
  onconfirm={(_reason, options) => $confirmDialog.onConfirm?.(options?.checked ?? false)}
  oncancel={() => $confirmDialog.onCancel?.()}
/>
