import React from 'react';
import { ConfirmDialog } from '../ui/CustomUI';

/**
 * Kept for older callers: a delete confirmation built on the shared ConfirmDialog.
 * New code should use ConfirmDialog directly.
 */
export default function DeletePopup({ isOpen, onClose, onConfirm, title, message, loading }) {
  return (
    <ConfirmDialog
      open={!!isOpen}
      onOpenChange={(open) => {
        if (!open) onClose?.();
      }}
      title={title || 'Are you sure?'}
      message={message || 'This action cannot be undone. All associated data will be permanently removed.'}
      confirmLabel="Delete now"
      tone="danger"
      loading={loading}
      onConfirm={onConfirm}
    />
  );
}
