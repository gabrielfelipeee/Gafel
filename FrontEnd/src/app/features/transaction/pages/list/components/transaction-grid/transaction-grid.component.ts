import { CurrencyPipe, DatePipe, NgClass } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { ItemActionEvent } from '@shared/interfaces/item-action-event.interface';
import { BankAccountTypeInfo } from '@shared/enums/bank-account-type.enum';
import { EmojiComponent } from '@shared/components/emoji/emoji.component';
import { CategoryType } from '@shared/enums/category-type.enum';
import { Transaction } from '@features/transaction/interfaces/transaction.interface';
import { NgIcon } from '@ng-icons/core';
import { IconButtonComponent } from '@shared/components/icon-button/icon-button.component';
import { ActionButton } from '@shared/interfaces/action-button.interface';

@Component({
  selector: 'app-transaction-grid',
  imports: [CurrencyPipe, NgClass, EmojiComponent, DatePipe, NgIcon, IconButtonComponent],
  templateUrl: './transaction-grid.component.html',
})
export class TransactionGridComponent {
  readonly CategoryType = CategoryType;
  readonly BankAccountTypeInfo = BankAccountTypeInfo;

  readonly transactions = input.required<Transaction[]>();
  readonly isLoading = input.required<boolean>();

  readonly actions = input.required<ActionButton[]>();
  readonly action = output<ItemActionEvent<ActionButton, Transaction>>();

  readonly toggleSettled = output<Transaction>();

  onAction(action: ActionButton, transaction: Transaction) {
    this.action.emit({ action, item: transaction });
  }

  onToggleSettled(transaction: Transaction) {
    this.toggleSettled.emit(transaction);
  }
}
