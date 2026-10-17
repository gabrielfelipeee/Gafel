import { CategoryType } from '../../../shared/enums/category-type.enum';

export interface CreateOrEditCategoryRequest {
  name: string;
  icon: string;
  type: CategoryType;
}
