import { FormControl } from '@angular/forms';
import { BankAccountType } from '../../../shared/enums/bank-account-type.enum';

export interface iCreateOrEditBankAccountForm {
  name: FormControl<string>;
  initialBalance: FormControl<number>;
  type: FormControl<BankAccountType>;
}
