import { inject, Injectable } from '@angular/core';
import { Dialog } from '@angular/cdk/dialog';
import { ConfirmationModalComponent } from '@shared/components/confirmation-modal/confirmation-modal.component';
import { firstValueFrom } from 'rxjs';
import { ConfirmationDialogData } from '@shared/interfaces/confirmation-dialog-data.interface';
import { ConfirmationDialogResult } from '@shared/interfaces/confirmation-dialog-result.interface';

@Injectable({
  providedIn: 'root',
})
export class ConfirmationModalService {
  private readonly dialog = inject(Dialog);

  async show(data: ConfirmationDialogData): Promise<ConfirmationDialogResult> {
    const dialogRef = this.dialog.open<ConfirmationDialogResult>(ConfirmationModalComponent, {
      data,
    });

    const result = await firstValueFrom(dialogRef.closed);
    return result!;
  }
}
