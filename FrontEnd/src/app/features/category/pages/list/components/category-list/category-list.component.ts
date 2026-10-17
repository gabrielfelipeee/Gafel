import { Component, input, output } from '@angular/core';
import { CategoryType } from '@shared/enums/category-type.enum';
import { CurrencyPipe, DecimalPipe, NgClass } from '@angular/common';
import { Category } from '@shared/interfaces/category.interface';
import { IconButtonComponent } from '@shared/components/icon-button/icon-button.component';
import { ItemActionEvent } from '@shared/interfaces/item-action-event.interface';
import { EmojiComponent } from '@shared/components/emoji/emoji.component';
import { ActionButton } from '@shared/interfaces/action-button.interface';

@Component({
  selector: 'app-category-list',
  imports: [NgClass, CurrencyPipe, DecimalPipe, IconButtonComponent, EmojiComponent],
  templateUrl: './category-list.component.html',
})
export class CategoryListComponent {
  readonly CategoryType = CategoryType;

  readonly categories = input.required<Category[]>();
  readonly categoryTypeFilter = input.required<CategoryType | undefined>();
  readonly isLoading = input.required<boolean>();

  readonly selectedCategoryIds = input.required<Set<string>>();
  readonly categorySelectionChange = output<{
    id: string;
    selected: boolean;
  }>();
  readonly allCategoriesSelectionChange = output<boolean>();

  readonly actions = input.required<ActionButton[]>();
  readonly action = output<ItemActionEvent<ActionButton, Category>>();

  onAction(action: ActionButton, category: Category) {
    this.action.emit({ action, item: category });
  }

  onSelectionChange(category: Category, event: Event) {
    const selected = (event.target as HTMLInputElement).checked;
    this.categorySelectionChange.emit({ id: category.id, selected });
  }

  onAllSelectionChange(event: Event) {
    const selected = (event.target as HTMLInputElement).checked;
    this.allCategoriesSelectionChange.emit(selected);
  }
}
