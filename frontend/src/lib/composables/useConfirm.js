import { writable } from 'svelte/store';

// Global confirmation dialog state
export const confirmDialog = writable({
  show: false,
  title: '',
  message: '',
  confirmText: 'Confirm',
  cancelText: 'Cancel',
  variant: 'danger',
  icon: null,
  checkboxLabel: null,
  checkboxHint: null,
  checkboxChecked: false,
  onConfirm: null,
  onCancel: null,
});

function dismissConfirmDialog() {
  confirmDialog.update((state) => ({ ...state, show: false }));
}

/**
 * @typedef {{ title?: string, message?: string, confirmText?: string, cancelText?: string, variant?: string, icon?: any }} ConfirmOptions
 */

/**
 * @template T
 * @param {ConfirmOptions & { checkboxLabel?: string, checkboxHint?: string, checkboxChecked?: boolean }} options
 * @param {(confirmed: boolean, checked: boolean) => T} toResult
 * @returns {Promise<T>}
 */
function openConfirmDialog(options, toResult) {
  return new Promise((resolve) => {
    confirmDialog.set({
      show: true,
      title: options.title || 'Confirm Action',
      message: options.message || 'Are you sure you want to proceed?',
      confirmText: options.confirmText || 'Confirm',
      cancelText: options.cancelText || 'Cancel',
      variant: options.variant || 'danger',
      icon: options.icon || null,
      checkboxLabel: options.checkboxLabel || null,
      checkboxHint: options.checkboxHint || null,
      checkboxChecked: options.checkboxChecked === true,
      onConfirm: (checked = false) => {
        dismissConfirmDialog();
        resolve(toResult(true, checked));
      },
      onCancel: () => {
        dismissConfirmDialog();
        resolve(toResult(false, false));
      },
    });
  });
}

/**
 * @param {string | ConfirmOptions} [optionsOrTitle]
 * @param {string} [maybeMessage]
 * @returns {Promise<boolean>}
 */
export function confirm(optionsOrTitle = {}, maybeMessage) {
  const options =
    typeof optionsOrTitle === 'string'
      ? { title: optionsOrTitle, message: maybeMessage }
      : optionsOrTitle;
  return openConfirmDialog(options, (confirmed) => confirmed);
}

/**
 * Confirmation dialog with one optional checkbox under the message.
 *
 * @param {ConfirmOptions & { checkboxLabel: string, checkboxHint?: string, checkboxChecked?: boolean }} options
 * @returns {Promise<{ confirmed: boolean, checked: boolean }>}
 */
export function confirmWithCheckbox(options) {
  return openConfirmDialog(options, (confirmed, checked) => ({ confirmed, checked }));
}
