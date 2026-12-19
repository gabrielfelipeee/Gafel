import { FormControl } from '@angular/forms';
import { TransactionFilterSort } from '../enums/transaction-filter-sort.enum';

export interface FilterTransactionForm {
  search: FormControl<string | null>;
  sort: FormControl<TransactionFilterSort | null>;

  isSettled: FormControl<boolean | null>;
  bankAccountId: FormControl<string | null>;
  categoryId: FormControl<string | null>;
  minimumAmount: FormControl<number | null>;
  maximumAmount: FormControl<number | null>;
}
