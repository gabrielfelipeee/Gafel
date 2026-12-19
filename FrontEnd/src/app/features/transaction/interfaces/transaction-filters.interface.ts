import { CategoryType } from '@shared/enums/category-type.enum';
import { PaginationQueryParams } from '@shared/interfaces/pagination-query-params.interface';
import { TransactionFilterSort } from '../enums/transaction-filter-sort.enum';

export interface TransactionRouteQueryParams extends PaginationQueryParams {
  search?: string;
  month?: string; // MM-YYYY
  sort?: TransactionFilterSort;
  type?: CategoryType;
}

export interface TransactionListFilters extends TransactionRouteQueryParams {
  isSettled?: boolean;
  minimumAmount?: number;
  maximumAmount?: number;
  bankAccountId?: string;
  categoryId?: string;
}

export interface TransactionFilters extends Omit<TransactionListFilters, 'month'> {
  startDate?: string;
  endDate?: string;
}
