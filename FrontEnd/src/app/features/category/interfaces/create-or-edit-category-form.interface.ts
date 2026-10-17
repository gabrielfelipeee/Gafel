import { FormControl } from '@angular/forms';
import { CategoryType } from '../../../shared/enums/category-type.enum';

export interface CreateOrEditCategoryForm {
  name: FormControl<string>;
  icon: FormControl<string>;
  type: FormControl<CategoryType>;
}
