import { BankAccountType } from '@shared/enums/bank-account-type.enum';

export interface TransactionBankAccount {
  id: string;
  name: string;
  type: BankAccountType;
}
