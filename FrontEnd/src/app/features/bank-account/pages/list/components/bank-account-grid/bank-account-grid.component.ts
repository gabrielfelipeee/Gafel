import { CurrencyPipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { ItemActionEvent } from '@shared/interfaces/item-action-event.interface';
import { BankAccount } from '@features/bank-account/interfaces/bank-account.interface';
import { BankAccountType, BankAccountTypeInfo } from '@shared/enums/bank-account-type.enum';
import { EmojiComponent } from '@shared/components/emoji/emoji.component';
import { ActionButton } from '@shared/interfaces/action-button.interface';
import { IconButtonComponent } from '@shared/components/icon-button/icon-button.component';

@Component({
  selector: 'app-bank-account-grid',
  imports: [CurrencyPipe, EmojiComponent, IconButtonComponent],
  templateUrl: './bank-account-grid.component.html',
})
export class BankAccountGridComponent {
  readonly BankAccountType = BankAccountType;
  readonly BankAccountTypeInfo = BankAccountTypeInfo;

  readonly bankAccounts = input.required<BankAccount[]>();
  readonly isLoading = input.required<boolean>();

  readonly actions = input.required<ActionButton[]>();
  readonly action = output<ItemActionEvent<ActionButton, BankAccount>>();

  onAction(action: ActionButton, bankAccount: BankAccount) {
    this.action.emit({ action, item: bankAccount });
  }
}
