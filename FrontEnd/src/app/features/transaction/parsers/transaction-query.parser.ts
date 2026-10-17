import { createQueryParser } from '@shared/query/parsers/create-query.parser';
import { TransactionFilters } from '../interfaces/transaction-filters.interface';
import { createEnumParser } from '@shared/query/parsers/create-enum.parser';
import { CategoryType } from '@shared/enums/category-type.enum';
import { createStringParser } from '@shared/query/parsers/create-string.parser';

export const TRANSACTION_LIMIT_OPTIONS = [10, 20, 50, 75];

export const transactionQueryParser = createQueryParser<TransactionFilters>({
  limits: TRANSACTION_LIMIT_OPTIONS,
  defaultLimit: TRANSACTION_LIMIT_OPTIONS[0],
  filters: {
    type: createEnumParser(CategoryType),
    bankAccountId: createStringParser(),
    categoryId: createStringParser(),
  },
});
