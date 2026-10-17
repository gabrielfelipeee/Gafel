import { BankAccountType } from '../../../shared/enums/bank-account-type.enum';

export interface iCreateOrEditBankAccountRequest {
  name: string;
  initialBalance: number;
  type: BankAccountType;
}
