import { ButtonVariant } from '@shared/types/button-variant.type';

export interface ActionButton {
  key: 'edit' | 'delete';
  variant: ButtonVariant;
  icon: string;
}
