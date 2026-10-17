import { ActionButton } from '@shared/interfaces/action-button.interface';

// Botões de ação padrão: editar e excluir.
export const DEFAULT_ACTION_BUTTONS: ActionButton[] = [
  {
    key: 'edit',
    variant: 'default',
    icon: 'heroPencil',
  },
  {
    key: 'delete',
    variant: 'error',
    icon: 'heroTrash',
  },
];
