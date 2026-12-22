import { Component, inject } from '@angular/core';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { provideIcons, NgIcon } from '@ng-icons/core';
import {
  heroCheckCircle,
  heroExclamationTriangle,
  heroInformationCircle,
  heroPlus,
  heroQuestionMarkCircle,
  heroTrash,
  heroXMark,
} from '@ng-icons/heroicons/outline';
import { IconButtonComponent } from '../icon-button/icon-button.component';
import { ConfirmationDialogData } from '@shared/interfaces/confirmation-dialog-data.interface';
import { FormsModule } from '@angular/forms';
import { ConfirmationDialogResult } from '@shared/interfaces/confirmation-dialog-result.interface';

@Component({
  selector: 'app-confirmation-modal',
  templateUrl: './confirmation-modal.component.html',
  imports: [IconButtonComponent, NgIcon, FormsModule],
  providers: [
    provideIcons({
      heroXMark,
      heroInformationCircle,
      heroExclamationTriangle,
      heroPlus,
      heroTrash,
      heroCheckCircle,
      heroQuestionMarkCircle,
    }),
  ],
})
export class ConfirmationModalComponent {
  readonly data = inject<ConfirmationDialogData>(DIALOG_DATA);
  private readonly dialogRef = inject<DialogRef<ConfirmationDialogResult>>(DialogRef);

  checkboxChecked = false;

  private readonly configs = {
    danger: {
      icon: 'heroTrash',
      iconClass: 'bg-error/15 text-error',
      buttonClass: 'btn-error',
      defaultText: 'Excluir',
    },

    warning: {
      icon: 'heroExclamationTriangle',
      iconClass: 'bg-warning/15 text-warning',
      buttonClass: 'btn-warning',
      defaultText: 'Continuar',
    },

    success: {
      icon: 'heroCheckCircle',
      iconClass: 'bg-success/15 text-success',
      buttonClass: 'btn-success',
      defaultText: 'Ok',
    },

    info: {
      icon: 'heroInformationCircle',
      iconClass: 'bg-info/15 text-info',
      buttonClass: 'btn-info',
      defaultText: 'Ok',
    },
  } as const;
  readonly config = this.configs[this.data.type];

  close(confirmed: boolean): void {
    this.dialogRef.close({
      confirmed,
      checkboxChecked: this.data.checkbox ? this.checkboxChecked : false,
    });
  }
}
