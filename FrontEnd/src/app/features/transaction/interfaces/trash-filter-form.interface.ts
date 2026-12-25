import { FormControl } from '@angular/forms';
import { CategoryType } from '@shared/enums/category-type.enum';

export interface TrashFilterTransactionForm {
  search: FormControl<string | null>;
  type: FormControl<CategoryType | null>;

  startDate: FormControl<string | null>;
  endDate: FormControl<string | null>;
}
