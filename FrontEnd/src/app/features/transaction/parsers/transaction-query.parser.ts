import { createQueryParser } from '@shared/query/parsers/create-query.parser';
import { TransactionRouteQueryParams } from '../interfaces/transaction-filters.interface';
import { createEnumParser } from '@shared/query/parsers/create-enum.parser';
import { CategoryType } from '@shared/enums/category-type.enum';
import { createStringParser } from '@shared/query/parsers/create-string.parser';
import { TransactionFilterSort } from '../enums/transaction-filter-sort.enum';

export const TRANSACTION_LIMIT_OPTIONS = [10, 20, 50, 75];

export const transactionQueryParser = createQueryParser<TransactionRouteQueryParams>({
  limits: TRANSACTION_LIMIT_OPTIONS,
  defaultLimit: TRANSACTION_LIMIT_OPTIONS[0],
  filters: {
    search: createStringParser(),
    month: createMonthParser(),
    sort: createEnumParser(TransactionFilterSort),
    type: createEnumParser(CategoryType),
  },
});

// Valida estritamente o formato 'MM-YYYY' (mês 01-12, ano 4 dígitos).
// Qualquer espaço, caractere extra ou quebra de linha invalida o valor.
const MONTH_REGEX = /^(0[1-9]|1[0-2])-\d{4}$/;
export function createMonthParser() {
  return (value: unknown): string | undefined => {
    if (typeof value !== 'string') return undefined;

    return MONTH_REGEX.test(value) ? value : undefined;
  };
}
