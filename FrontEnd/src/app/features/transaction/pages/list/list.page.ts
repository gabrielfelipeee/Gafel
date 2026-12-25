import { NgTemplateOutlet } from '@angular/common';
import { Component, effect, inject, OnInit, signal, viewChild } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import {
  heroAdjustmentsHorizontal,
  heroArrowDown,
  heroArrowPath,
  heroArrowsUpDown,
  heroArrowUp,
  heroBanknotes,
  heroBuildingLibrary,
  heroCheck,
  heroChevronDown,
  heroClock,
  heroDevicePhoneMobile,
  heroFunnel,
  heroListBullet,
  heroPencil,
  heroPlus,
  heroSquares2x2,
  heroTrash,
  heroWallet,
  heroXMark,
} from '@ng-icons/heroicons/outline';
import { ButtonComponent } from '@shared/components/button/button.component';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { PaginatorComponent } from '@shared/components/paginator/paginator.component';
import { createListResource } from '@shared/query/create-list-resource';
import { EmptyListComponent } from '@shared/components/empty-list/empty-list.component';
import { RefreshService } from '@shared/services/refresh.service';
import { REFRESH_KEYS } from '@shared/constants/refresh-keys.constant';
import { ItemActionEvent } from '@shared/interfaces/item-action-event.interface';
import { ConfirmationModalService } from '@shared/services/confirmation-modal.service';
import { ToastService } from '@shared/services/toast.service';
import { iErrorResponse } from '@shared/interfaces/error-response.interface';
import { ApiErrorHandlerService } from '@shared/services/api-error-handler.service';
import { BreakpointObserverService } from '@shared/services/breakpoint-observer.service';
import { ContentSkeletonComponent } from '@shared/components/content-skeleton/content-skeleton.component';
import { IconButtonComponent } from '@shared/components/icon-button/icon-button.component';
import { ViewMode } from '@shared/types/view-mode.type';
import { TransactionApi } from '@features/transaction/apis/transaction.api';
import {
  TransactionFilters,
  TransactionListFilters,
} from '@features/transaction/interfaces/transaction-filters.interface';
import { Transaction } from '@features/transaction/interfaces/transaction.interface';
import {
  TRANSACTION_LIMIT_OPTIONS,
  transactionQueryParser,
} from '@features/transaction/parsers/transaction-query.parser';
import { TransactionGridComponent } from './components/transaction-grid/transaction-grid.component';
import { TransactionListComponent } from './components/transaction-list/transaction-list.component';
import { DEFAULT_ACTION_BUTTONS } from '@shared/constants/action-buttons.constants';
import { ActionButton } from '@shared/interfaces/action-button.interface';
import { CustomRadioGroupComponent } from '@shared/components/custom-radio-group/custom-radio-group.component';
import { CustomRadioGroupOption } from '@shared/interfaces/custom-radio-group-option.interface';
import { CategoryType, CategoryTypeInfo } from '@shared/enums/category-type.enum';
import { DrawerComponent } from '@shared/components/drawer/drawer.component';
import { MonthPickerComponent } from '@shared/components/month-picker/month-picker.component';
import { parseMonthYearToDateRange } from '@shared/utils/parse-month-year-to-date-range.utils';
import { CustomSelectComponent } from '@shared/components/custom-select/custom-select.component';
import { SelectOption } from '@shared/interfaces/select-option.interface';
import { BankAccountApi } from '@shared/apis/bank-account.api';
import { BankAccountTypeInfo } from '@shared/enums/bank-account-type.enum';
import { FilterTransactionForm } from '@features/transaction/interfaces/filter-form.interface';
import { debounceTime, distinctUntilChanged, finalize } from 'rxjs';
import { CategoryApi } from '@shared/apis/category.api';
import { Category } from '@shared/interfaces/category.interface';
import { CustomInputComponent } from '@shared/components/custom-input/custom-input.component';
import { faSolidBrazilianRealSign } from '@ng-icons/font-awesome/solid';
import { FormErrorMessages } from '@shared/types/form-validation.types';
import { TRANSACTION_RULES } from '@features/transaction/rules/transaction.rules';
import { formatCurrency } from '@shared/utils/currency-format.utils';
import { compareNumberFieldsValidator } from '@shared/validators/compare-number-fields.validator';
import { TransactionFilterSort } from '@features/transaction/enums/transaction-filter-sort.enum';
import { TransactionTrashDrawerComponent } from './components/transaction-trash-drawer/transaction-trash-drawer.component';

@Component({
  selector: 'app-list-transaction',
  templateUrl: './list.page.html',
  imports: [
    ButtonComponent,
    PaginatorComponent,
    FormsModule,
    ReactiveFormsModule,
    EmptyListComponent,
    RouterOutlet,
    ContentSkeletonComponent,
    IconButtonComponent,
    TransactionGridComponent,
    TransactionListComponent,
    CustomRadioGroupComponent,
    DrawerComponent,
    MonthPickerComponent,
    NgTemplateOutlet,
    CustomSelectComponent,
    CustomInputComponent,
    TransactionTrashDrawerComponent,
  ],
  providers: [
    provideIcons({
      heroFunnel,
      heroTrash,
      heroPencil,
      heroPlus,
      heroWallet,
      heroBanknotes,
      heroDevicePhoneMobile,
      heroBuildingLibrary,
      heroSquares2x2,
      heroArrowDown,
      heroArrowUp,
      heroListBullet,
      heroCheck,
      heroClock,
      heroAdjustmentsHorizontal,
      heroChevronDown,
      faSolidBrazilianRealSign,
      heroArrowsUpDown,
      heroArrowPath,
      heroXMark,
    }),
  ],
})
export class ListPage implements OnInit {
  private readonly filterDrawer = viewChild.required(DrawerComponent);

  readonly TRANSACTION_LIMIT_OPTIONS = TRANSACTION_LIMIT_OPTIONS;
  readonly DEFAULT_ACTION_BUTTONS = DEFAULT_ACTION_BUTTONS;

  readonly filterFormErrorMessages: FormErrorMessages<FilterTransactionForm> = {
    minimumAmount: {
      min: `O valor mínimo deve ser de pelo menos ${formatCurrency(TRANSACTION_RULES.AMOUNT.MIN)}.`,
      max: `O valor mínimo não pode exceder ${formatCurrency(TRANSACTION_RULES.AMOUNT.MAX)}.`,
    },
    maximumAmount: {
      min: `O valor máximo deve ser de pelo menos ${formatCurrency(TRANSACTION_RULES.AMOUNT.MIN)}.`,
      max: `O valor máximo não pode exceder ${formatCurrency(TRANSACTION_RULES.AMOUNT.MAX)}.`,
      numberComparison: 'O valor máximo deve ser maior ou igual ao valor mínimo.',
    },
  };
  readonly categoryTypeOptions: CustomRadioGroupOption<CategoryType | undefined>[] = [
    {
      value: undefined,
      label: 'todos',
    },
    {
      value: CategoryType.Income,
      label: 'receita',
      icon: 'heroArrowUp',
      variant: 'success',
    },
    {
      value: CategoryType.Expense,
      label: 'despesa',
      icon: 'heroArrowDown',
      variant: 'error',
    },
  ];
  readonly sortOptions: SelectOption<TransactionFilterSort>[] = [
    {
      value: TransactionFilterSort.DateDescending,
      label: 'Mais recente',
      icon: 'heroArrowDown',
    },
    {
      value: TransactionFilterSort.DateAscending,
      label: 'Mais antiga',
      icon: 'heroArrowUp',
    },
    {
      value: TransactionFilterSort.AmountDescending,
      label: 'Maior valor',
      icon: 'heroArrowTrendingUp',
    },
    {
      value: TransactionFilterSort.AmountAscending,
      label: 'Menor valor',
      icon: 'heroArrowTrendingDown',
    },
  ];
  readonly settlementStatusOptions: CustomRadioGroupOption<boolean | null>[] = [
    {
      value: null,
      label: 'todos',
    },
    {
      value: true,
      label: 'liquidados',
      variant: 'success',
    },
    {
      value: false,
      label: 'pendentes',
      variant: 'error',
    },
  ];

  private readonly router = inject(Router);
  private readonly transactionApi = inject(TransactionApi);
  private readonly bankAccountApi = inject(BankAccountApi);
  private readonly categoryApi = inject(CategoryApi);
  private readonly refreshService = inject(RefreshService);
  private readonly confirmationModalService = inject(ConfirmationModalService);
  private readonly toastService = inject(ToastService);
  private readonly apiErrorHandlerService = inject(ApiErrorHandlerService);
  readonly breakpointObserverService = inject(BreakpointObserverService);
  readonly route = inject(ActivatedRoute);
  readonly formBuilder = inject(FormBuilder);

  readonly viewMode = signal<ViewMode>('list');
  readonly bankAccountOptions = signal<SelectOption<string>[]>([]);
  readonly dueStatusOptions = signal<SelectOption<string>[]>([]);
  readonly categories = signal<Category[]>([]);
  readonly categoryOptions = signal<SelectOption<string>[]>([]);

  readonly selectedTransactionIds = new Set<string>();
  readonly isDeletingSelected = signal(false);

  readonly filterForm = this.formBuilder.group<FilterTransactionForm>(
    {
      search: this.formBuilder.control<string | null>(null),
      sort: this.formBuilder.control<TransactionFilterSort | null>(null),
      bankAccountId: this.formBuilder.control<string | null>(null),
      categoryId: this.formBuilder.control<string | null>(null),
      minimumAmount: this.formBuilder.control<number | null>(null, {
        validators: [
          Validators.min(TRANSACTION_RULES.AMOUNT.MIN),
          Validators.max(TRANSACTION_RULES.AMOUNT.MAX),
        ],
      }),
      maximumAmount: this.formBuilder.control<number | null>(null, {
        validators: [
          Validators.min(TRANSACTION_RULES.AMOUNT.MIN),
          Validators.max(TRANSACTION_RULES.AMOUNT.MAX),
        ],
      }),
      isSettled: this.formBuilder.control<boolean | null>(null),
    },
    {
      validators: compareNumberFieldsValidator('minimumAmount', 'maximumAmount'),
    },
  );

  private readonly transactionList = createListResource<TransactionListFilters, Transaction>({
    parser: transactionQueryParser,
    fetch: ({ offset, limit, filters }) => {
      const { month, ...otherFilters } = filters;
      const dates = month ? parseMonthYearToDateRange(month) : null;

      const params: TransactionFilters = {
        limit,
        offset,
        sort: otherFilters.sort,
        type: otherFilters.type,
        search: otherFilters.search,
        isSettled: otherFilters.isSettled,
        bankAccountId: otherFilters.bankAccountId,
        categoryId: otherFilters.categoryId,
        minimumAmount: otherFilters.minimumAmount,
        maximumAmount: otherFilters.maximumAmount,
      };
      if (dates) {
        params.startDate = dates.startDate;
        params.endDate = dates.endDate;
      }
      return this.transactionApi.getAll(params);
    },
    refresh$: this.refreshService.on(REFRESH_KEYS.TRANSACTIONS),
  });
  readonly response = this.transactionList.response;
  readonly onOffsetChange = this.transactionList.setOffset;
  readonly onLimitChange = this.transactionList.setLimit;
  readonly filters = this.transactionList.filters;
  readonly isLoading = this.transactionList.isLoading;

  constructor() {
    effect(() => {
      if (!this.breakpointObserverService.isDesktop()) this.viewMode.set('grid');
    });
  }

  ngOnInit(): void {
    this.loadFilterOptions();

    this.filterForm.patchValue({
      search: this.filters()?.search ?? null,
      sort: this.filters()?.sort ?? this.sortOptions[0].value,
    });

    this.filterForm.controls.search.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe(value =>
        this.transactionList.setFilters({
          search: value?.trim() || undefined,
        }),
      );

    this.filterForm.controls.sort.valueChanges.pipe(distinctUntilChanged()).subscribe(value => {
      this.transactionList.setFilters({ sort: value || undefined });
    });
  }

  onViewModeChange(mode: ViewMode): void {
    this.viewMode.set(mode);

    const transactionIds = new Set(this.response().items.map(transaction => transaction.id));
    this.selectedTransactionIds.forEach(id => {
      if (!transactionIds.has(id)) this.selectedTransactionIds.delete(id);
    });
  }

  // region Filtros
  onMonthChange(month: string): void {
    this.transactionList.setFilters({ month });
  }
  onCategoryTypeChange(type?: CategoryType): void {
    this.transactionList.setFilters({ type });
  }

  applyFilters() {
    if (this.filterForm.invalid) {
      this.toastService.show(
        'warning',
        'Não foi possível aplicar os filtros',
        'Verifique os campos destacados e corrija os valores informados.',
      );
      return;
    }

    const raw = this.filterForm.getRawValue();

    this.transactionList.setLocalFilters({
      bankAccountId: raw.bankAccountId || undefined,
      categoryId: raw.categoryId || undefined,
      isSettled: raw.isSettled ?? undefined,
      minimumAmount: raw.minimumAmount ?? undefined,
      maximumAmount: raw.maximumAmount ?? undefined,
    });
    this.filterDrawer().onClose();
  }
  clearFilters() {
    this.filterForm.patchValue({
      isSettled: null,
      bankAccountId: null,
      categoryId: null,
      maximumAmount: null,
      minimumAmount: null,
    });
    this.transactionList.setLocalFilters({});
    this.filterDrawer().onClose();
  }
  // endregion Filtros

  onTransactionSelectionChange(result: { id: string; selected: boolean }): void {
    if (result?.selected) this.selectedTransactionIds.add(result.id);
    else this.selectedTransactionIds.delete(result.id);
  }
  onAllTransactionsSelectionChange(selected: boolean): void {
    if (selected)
      this.response().items.forEach(transaction => this.selectedTransactionIds.add(transaction.id));
    else this.selectedTransactionIds.clear();
  }
  clearTransactionSelection(): void {
    this.selectedTransactionIds.clear();
  }

  async deleteSelectedTransactions(): Promise<void> {
    const ids = [...this.selectedTransactionIds];
    const count = ids.length;

    if (count === 0) return;

    if (count > 100) {
      this.toastService.show(
        'warning',
        'Limite de exclusão em lote',
        'Selecione no máximo 100 lançamentos por vez.',
      );
      return;
    }

    const transactionLabel = count === 1 ? 'lançamento' : 'lançamentos';

    const result = await this.confirmationModalService.show({
      title: count === 1 ? 'Excluir lançamento selecionado' : 'Excluir lançamentos selecionados',
      message: `Tem certeza de que deseja excluir ${count} ${transactionLabel}?`,
      type: 'danger',
      checkbox: {
        label: 'Excluir permanentemente',
        tooltip:
          'Se marcado, serão excluídos definitivamente. Caso contrário, poderão ser restaurados pela lixeira.',
      },
    });
    if (!result.confirmed) return;

    this.isDeletingSelected.set(true);
    this.transactionApi
      .batchDelete(ids, !result.checkboxChecked)
      .pipe(finalize(() => this.isDeletingSelected.set(false)))
      .subscribe({
        next: response => {
          this.selectedTransactionIds.clear();

          if (response?.idsNotFound.length) {
            const deletedCount = count - response.idsNotFound.length;

            const deletedMessage =
              deletedCount === 1
                ? '1 lançamento excluído'
                : `${deletedCount} lançamentos excluídos`;

            const notFoundMessage =
              response.idsNotFound.length === 1
                ? '1 não foi encontrado'
                : `${response.idsNotFound.length} não foram encontrados`;

            this.toastService.show(
              'warning',
              'Exclusão parcialmente concluída',
              `${deletedMessage}. ${notFoundMessage}.`,
            );
          } else {
            this.toastService.show(
              'success',
              count === 1 ? 'Lançamento excluído' : 'Lançamentos excluídos',
              `${count} ${transactionLabel} excluído${count === 1 ? '' : 's'} com sucesso.`,
            );
          }

          this.refreshService.trigger(REFRESH_KEYS.TRANSACTIONS);
        },
        error: (error: iErrorResponse) => {
          this.apiErrorHandlerService.show(
            error,
            'Não foi possível excluir os lançamentos',
            'Tivemos um problema ao excluir os lançamentos. Tente novamente em alguns instantes.',
          );
        },
      });
  }

  onToggleSettled(transaction: Transaction) {
    const isSettled = !transaction.isSettled;

    this.transactionApi.settle(transaction.id, isSettled).subscribe({
      next: () => {
        const type = transaction.category.type === CategoryType.Income ? 'receita' : 'despesa';
        this.toastService.show(
          'success',
          'Status atualizado',
          `A ${type} foi ${isSettled ? 'marcada como paga' : 'marcada como pendente'} com sucesso.`,
        );

        this.refreshService.trigger(REFRESH_KEYS.TRANSACTIONS);
      },
      error: (error: iErrorResponse) => {
        this.apiErrorHandlerService.show(
          error,
          'Não foi possível atualizar o status',
          'Ocorreu um erro ao atualizar o status do lançamento. Tente novamente em alguns instantes.',
        );
      },
    });
  }

  async handleTransactionAction(event: ItemActionEvent<ActionButton, Transaction>) {
    switch (event.action.key) {
      case 'edit':
        this.onCreateOrEditTransaction(event.item);
        break;

      case 'delete':
        await this.deleteTransaction(event.item);
        break;
    }
  }
  onCreateOrEditTransaction(transaction?: Transaction): void {
    this.router.navigate([transaction?.id ?? 'novo'], {
      relativeTo: this.route,
      queryParamsHandling: 'preserve',
    });
  }
  private async deleteTransaction(transaction: Transaction) {
    const result = await this.confirmationModalService.show({
      title: 'Excluir lançamento',
      message: 'Tem certeza de que deseja excluir este lançamento?',
      type: 'danger',
      checkbox: {
        label: 'Excluir permanentemente',
        tooltip:
          'Se marcado, será excluído definitivamente. Caso contrário, poderá ser restaurado pela lixeira.',
      },
    });

    if (!result.confirmed) return;

    this.transactionApi.delete(transaction.id, !result.checkboxChecked).subscribe({
      next: () => {
        this.toastService.show(
          'success',
          'Lançamento excluído',
          'O lançamento foi excluído com sucesso.',
        );
        this.refreshService.trigger(REFRESH_KEYS.TRANSACTIONS);
      },
      error: (error: iErrorResponse) => {
        this.apiErrorHandlerService.show(
          error,
          'Não foi possível excluir o lançamento',
          'Tivemos um problema ao excluir o lançamento. Tente novamente em alguns instantes.',
        );
      },
    });
  }

  private loadFilterOptions(): void {
    this.bankAccountApi.getAll().subscribe({
      next: response =>
        this.bankAccountOptions.set(
          response.items.map(b => ({
            icon: BankAccountTypeInfo[b.type].icon!,
            label: b.name,
            value: b.id,
          })),
        ),
    });

    this.categoryApi.getAll().subscribe(response => {
      const categories = response.items;
      const categoryIdControl = this.filterForm.controls.categoryId;

      this.categories.set(categories);

      const filteredCategories = this.filterCategoriesByType(categories, this.filters()?.type);

      if (!filteredCategories.some(c => c.id === categoryIdControl.value))
        categoryIdControl.setValue(null);

      this.categoryOptions.set(this.mapCategoryOptions(filteredCategories));
    });
  }

  private mapCategoryOptions(categories: Category[]): SelectOption<string>[] {
    return categories.map(c => ({
      icon: CategoryTypeInfo[c.type].icon!,
      label: c.name,
      value: c.id,
    }));
  }
  private filterCategoriesByType(categories: Category[], type?: CategoryType): Category[] {
    if (type === undefined || type === null) return categories;

    return categories.filter(category => category.type === type);
  }
}
