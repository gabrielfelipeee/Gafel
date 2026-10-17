import { CurrencyPipe, DecimalPipe, NgClass } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { CategoryType } from '@shared/enums/category-type.enum';
import { Category } from '@shared/interfaces/category.interface';
import { ItemActionsComponent } from '@shared/components/item-actions/item-actions.component';
import { ItemActionEvent } from '@shared/interfaces/item-action-event.interface';
import { iItemActionData } from '@shared/interfaces/item-action-data.interface';
import { CategoryAction } from '@features/category/types/category-action.type';
import { EmojiComponent } from '@shared/components/emoji/emoji.component';
import { IconButtonComponent } from '@shared/components/icon-button/icon-button.component';

@Component({
  selector: 'app-category-grid',
  imports: [
    CurrencyPipe,
    DecimalPipe,
    ItemActionsComponent,
    NgClass,
    EmojiComponent,
    NgClass,
    IconButtonComponent,
  ],
  templateUrl: './category-grid.component.html',
})
export class CategoryGridComponent {
  readonly CategoryType = CategoryType;

  readonly categories = input.required<Category[]>();
  readonly isLoading = input.required<boolean>();

  readonly actions = input.required<iItemActionData<CategoryAction>[]>();
  readonly action = output<ItemActionEvent<CategoryAction, Category>>();

  onAction(event: ItemActionEvent<CategoryAction, Category>) {
    this.action.emit(event);
  }
}
