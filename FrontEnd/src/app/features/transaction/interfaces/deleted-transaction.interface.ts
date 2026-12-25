import { Category } from '@shared/interfaces/category.interface';
import { TransactionBankAccount } from './transaction-bank-account.interface';

export interface DeletedTransaction {
  id: string;
  amount: number;
  deletedAt: string;
  purgeEligibleAt: string;
  isSettled: boolean;
  category: Category;
  bankAccount: TransactionBankAccount;
}
