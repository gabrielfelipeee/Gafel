export interface ConfirmationDialogData {
  title: string;
  message: string;
  type: 'danger' | 'warning' | 'success' | 'info';

  checkbox?: {
    label: string;
    tooltip: string;
  };

  cancelText?: string;
  confirmText?: string;
}
