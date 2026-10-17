import { CategoryType } from '@shared/enums/category-type.enum';
import { PaginationQueryParams } from '@shared/interfaces/pagination-query-params.interface';

export interface TransactionFilters extends PaginationQueryParams {
  startDate?: string;
  endDate?: string;

  type?: CategoryType;
  isSettled?: boolean;
  minimumAmount?: number;
  maximumAmount?: number;

  bankAccountId?: string;
  categoryId?: string;
}
