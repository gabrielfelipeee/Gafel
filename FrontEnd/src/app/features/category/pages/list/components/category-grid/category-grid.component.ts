import { CurrencyPipe, DecimalPipe, NgClass } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { CategoryType } from '@shared/enums/category-type.enum';
import { Category } from '@shared/interfaces/category.interface';
import { ItemActionEvent } from '@shared/interfaces/item-action-event.interface';
import { EmojiComponent } from '@shared/components/emoji/emoji.component';
import { IconButtonComponent } from '@shared/components/icon-button/icon-button.component';
import { ActionButton } from '@shared/interfaces/action-button.interface';

@Component({
  selector: 'app-category-grid',
  imports: [CurrencyPipe, DecimalPipe, NgClass, EmojiComponent, NgClass, IconButtonComponent],
  templateUrl: './category-grid.component.html',
})
export class CategoryGridComponent {
  readonly CategoryType = CategoryType;

  readonly categories = input.required<Category[]>();
  readonly isLoading = input.required<boolean>();

  readonly actions = input.required<ActionButton[]>();
  readonly action = output<ItemActionEvent<ActionButton, Category>>();

  onAction(action: ActionButton, category: Category) {
    this.action.emit({ action, item: category });
  }
}
