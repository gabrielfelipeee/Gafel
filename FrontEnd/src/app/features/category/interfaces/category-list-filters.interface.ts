import { CategoryType } from '../../../shared/enums/category-type.enum';

export interface CategoryListFilters {
  type?: CategoryType;
  categoryName?: string;
}
