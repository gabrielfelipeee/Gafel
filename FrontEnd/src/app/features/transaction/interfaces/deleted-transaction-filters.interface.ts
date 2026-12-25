import { CategoryType } from '@shared/enums/category-type.enum';
import { PaginationQueryParams } from '@shared/interfaces/pagination-query-params.interface';

export interface DeletedTransactionFilters extends PaginationQueryParams {
  search?: string;
  startDate?: string;
  endDate?: string;
  type?: CategoryType;
}
