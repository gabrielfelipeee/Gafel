import { Component, input, output } from '@angular/core';
import { CurrencyPipe, DatePipe, NgClass } from '@angular/common';
import { IconButtonComponent } from '@shared/components/icon-button/icon-button.component';
import { ItemActionEvent } from '@shared/interfaces/item-action-event.interface';
import { EmojiComponent } from '@shared/components/emoji/emoji.component';
import { CategoryType } from '@shared/enums/category-type.enum';
import { Transaction } from '@features/transaction/interfaces/transaction.interface';
import { BankAccountTypeInfo } from '@shared/enums/bank-account-type.enum';
import { NgIcon } from '@ng-icons/core';
import { ActionButton } from '@shared/interfaces/action-button.interface';

@Component({
  selector: 'app-transaction-list',
  imports: [NgClass, CurrencyPipe, IconButtonComponent, EmojiComponent, DatePipe, NgIcon],
  templateUrl: './transaction-list.component.html',
})
export class TransactionListComponent {
  readonly CategoryType = CategoryType;
  readonly BankAccountTypeInfo = BankAccountTypeInfo;

  readonly transactions = input.required<Transaction[]>();
  readonly isLoading = input.required<boolean>();

  readonly actions = input.required<ActionButton[]>();
  readonly action = output<ItemActionEvent<ActionButton, Transaction>>();

  readonly selectedTransactionIds = input.required<Set<string>>();
  readonly transactionSelectionChange = output<{
    id: string;
    selected: boolean;
  }>();
  readonly allTransactionsSelectionChange = output<boolean>();

  readonly toggleSettled = output<Transaction>();

  onAction(action: ActionButton, transaction: Transaction) {
    this.action.emit({ action, item: transaction });
  }

  onSelectionChange(transaction: Transaction, event: Event) {
    const selected = (event.target as HTMLInputElement).checked;
    this.transactionSelectionChange.emit({ id: transaction.id, selected });
  }

  onAllSelectionChange(event: Event) {
    const selected = (event.target as HTMLInputElement).checked;
    this.allTransactionsSelectionChange.emit(selected);
  }

  onToggleSettled(transaction: Transaction) {
    this.toggleSettled.emit(transaction);
  }
}
