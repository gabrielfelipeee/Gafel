import { Component, input, output } from '@angular/core';
import { CurrencyPipe, NgClass } from '@angular/common';
import { IconButtonComponent } from '@shared/components/icon-button/icon-button.component';
import { ItemActionEvent } from '@shared/interfaces/item-action-event.interface';
import { BankAccountType, BankAccountTypeInfo } from '@shared/enums/bank-account-type.enum';
import { BankAccount } from '@features/bank-account/interfaces/bank-account.interface';
import { EmojiComponent } from '@shared/components/emoji/emoji.component';
import { ActionButton } from '@shared/interfaces/action-button.interface';

@Component({
  selector: 'app-bank-account-list',
  imports: [NgClass, CurrencyPipe, IconButtonComponent, EmojiComponent],
  templateUrl: './bank-account-list.component.html',
})
export class BankAccountListComponent {
  readonly BankAccountType = BankAccountType;
  readonly BankAccountTypeInfo = BankAccountTypeInfo;

  readonly bankAccounts = input.required<BankAccount[]>();
  readonly isLoading = input.required<boolean>();

  readonly actions = input.required<ActionButton[]>();
  readonly action = output<ItemActionEvent<ActionButton, BankAccount>>();

  readonly selectedBankAccountIds = input.required<Set<string>>();
  readonly bankAccountSelectionChange = output<{
    id: string;
    selected: boolean;
  }>();
  readonly allBankAccountsSelectionChange = output<boolean>();

  onAction(action: ActionButton, bankAccount: BankAccount) {
    this.action.emit({ action, item: bankAccount });
  }

  onSelectionChange(bankAccount: BankAccount, event: Event) {
    const selected = (event.target as HTMLInputElement).checked;
    this.bankAccountSelectionChange.emit({ id: bankAccount.id, selected });
  }

  onAllSelectionChange(event: Event) {
    const selected = (event.target as HTMLInputElement).checked;
    this.allBankAccountsSelectionChange.emit(selected);
  }
}
