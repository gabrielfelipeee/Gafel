import { EnumInfo } from '@shared/types/enum-info.type';

export enum CategoryType {
  Expense,
  Income,
}

export const CategoryTypeInfo: EnumInfo<CategoryType> = {
  [CategoryType.Expense]: {
    label: 'Despesa',
    icon: 'heroArrowDown',
  },
  [CategoryType.Income]: {
    label: 'Receita',
    icon: 'heroArrowUp',
  },
};
