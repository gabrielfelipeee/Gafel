import { Category } from '@shared/interfaces/category.interface';
import { TransactionBankAccount } from './transaction-bank-account.interface';

export interface Transaction {
  id: string;
  description: string | null;
  date: string;
  amount: number;
  isSettled: boolean;
  bankAccount: TransactionBankAccount;
  category: Category;
}
