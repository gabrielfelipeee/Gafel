import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CurrencyPipe, DatePipe, NgClass } from '@angular/common';
import {
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
  CUSTOM_ELEMENTS_SCHEMA,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { provideIcons, NgIcon } from '@ng-icons/core';
import {
  heroArchiveBox,
  heroArrowPath,
  heroCalendar,
  heroCalendarDays,
  heroCheck,
  heroChevronLeft,
  heroChevronRight,
  heroExclamationTriangle,
  heroInformationCircle,
  heroMagnifyingGlass,
  heroTrash,
} from '@ng-icons/heroicons/outline';
import { CategoryType } from '@shared/enums/category-type.enum';
import { ButtonComponent } from '@shared/components/button/button.component';
import { CustomRadioGroupComponent } from '@shared/components/custom-radio-group/custom-radio-group.component';
import { DrawerComponent } from '@shared/components/drawer/drawer.component';
import { IconButtonComponent } from '@shared/components/icon-button/icon-button.component';
import { CustomRadioGroupOption } from '@shared/interfaces/custom-radio-group-option.interface';
import { ApiErrorHandlerService } from '@shared/services/api-error-handler.service';
import { iErrorResponse } from '@shared/interfaces/error-response.interface';
import { TransactionApi } from '@features/transaction/apis/transaction.api';
import { debounceTime, distinctUntilChanged, finalize } from 'rxjs';
import { DeletedTransaction } from '@features/transaction/interfaces/deleted-transaction.interface';
import { EmojiComponent } from '@shared/components/emoji/emoji.component';
import { CustomInputComponent } from '@shared/components/custom-input/custom-input.component';
import { TrashFilterTransactionForm } from '@features/transaction/interfaces/trash-filter-form.interface';
import { ConfirmationModalService } from '@shared/services/confirmation-modal.service';
import { ToastService } from '@shared/services/toast.service';
import { BankAccountTypeInfo } from '@shared/enums/bank-account-type.enum';
import { PagedResponse } from '@shared/interfaces/paged-response.interface';
import { dateRangeValidator } from '@shared/validators/date-range.validator';
import { FormErrorMessages } from '@shared/types/form-validation.types';
import 'cally';
import { CustomInputDateComponent } from '@shared/components/custom-input-date/custom-input-date.component';
import { RefreshService } from '@shared/services/refresh.service';
import { REFRESH_KEYS } from '@shared/constants/refresh-keys.constant';
import { SimplePaginationComponent } from '@shared/components/simple-pagination/simple-pagination.component';

@Component({
  selector: 'app-transaction-trash-drawer',
  templateUrl: './transaction-trash-drawer.component.html',
  imports: [
    ButtonComponent,
    CustomRadioGroupComponent,
    CurrencyPipe,
    DatePipe,
    DrawerComponent,
    IconButtonComponent,
    NgIcon,
    ReactiveFormsModule,
    EmojiComponent,
    CustomInputComponent,
    NgClass,
    CustomInputDateComponent,
    SimplePaginationComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    provideIcons({
      heroArrowPath,
      heroCalendarDays,
      heroCheck,
      heroExclamationTriangle,
      heroMagnifyingGlass,
      heroTrash,
      heroInformationCircle,
      heroChevronLeft,
      heroChevronRight,
      heroCalendar,
      heroArchiveBox,
    }),
  ],
})
export class TransactionTrashDrawerComponent implements OnInit {
  readonly LIMIT = 20;
  readonly categoryTypeOptions: CustomRadioGroupOption<CategoryType | null>[] = [
    {
      value: null,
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

  readonly CategoryType = CategoryType;
  readonly BankAccountTypeInfo = BankAccountTypeInfo;

  readonly filterFormErrorMessages: FormErrorMessages<TrashFilterTransactionForm> = {
    startDate: {
      startDateAfterEndDate: 'Deve ser menor/igual a data final',
    },
    endDate: {
      dateRangeTooLong: 'O intervalo máximo é 1 ano',
    },
  };
  private readonly refreshService = inject(RefreshService);
  private readonly transactionApi = inject(TransactionApi);
  private readonly apiErrorHandlerService = inject(ApiErrorHandlerService);
  private readonly confirmationModalService = inject(ConfirmationModalService);
  private readonly toastService = inject(ToastService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  readonly transactions = signal<PagedResponse<DeletedTransaction>>({
    items: [],
    limit: this.LIMIT,
    offset: 0,
    total: 0,
  });
  readonly offset = signal(0);
  readonly isLoading = signal(false);
  readonly hasActiveFilters = signal(false);

  readonly filterForm = this.formBuilder.group<TrashFilterTransactionForm>(
    {
      search: this.formBuilder.control<string | null>(null),
      type: this.formBuilder.control<CategoryType | null>(null),
      startDate: this.formBuilder.control<string | null>(null),
      endDate: this.formBuilder.control<string | null>(null),
    },
    { validators: dateRangeValidator('startDate', 'endDate') },
  );

  ngOnInit() {
    this.filterForm.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        const { search, type, startDate, endDate } = this.filterForm.getRawValue();

        this.hasActiveFilters.set(
          Boolean(search?.trim()) || type !== null || Boolean(startDate) || Boolean(endDate),
        );

        this.offset.set(0);
        this.loadTrash();
      });
  }

  restoreTransaction(transaction: DeletedTransaction) {
    this.transactionApi.restore(transaction.id).subscribe({
      next: () => {
        this.toastService.show(
          'success',
          'Lançamento restaurado',
          'O lançamento voltou para a lista de transações.',
        );
        this.loadTrash(transaction);
        this.refreshService.trigger(REFRESH_KEYS.TRANSACTIONS);
      },
      error: (error: iErrorResponse) => {
        this.apiErrorHandlerService.show(
          error,
          'Não foi possível restaurar o lançamento',
          'Tivemos um problema ao restaurar o lançamento. Tente novamente.',
        );
      },
    });
  }
  permanentlyDelete(transaction: DeletedTransaction) {
    this.transactionApi.permanentlyDelete(transaction.id).subscribe({
      next: () => {
        this.toastService.show(
          'success',
          'Lançamento excluído',
          'O lançamento foi excluído permanentemente.',
        );
        this.loadTrash(transaction);
      },
      error: (error: iErrorResponse) => {
        this.apiErrorHandlerService.show(
          error,
          'Não foi possível concluir a exclusão',
          'Tivemos um problema ao excluir os lançamentos. Tente novamente.',
        );
      },
    });
  }
  async emptyTrash() {
    const result = await this.confirmationModalService.show({
      title: 'Esvaziar lixeira',
      message: 'Tem certeza de que deseja excluir permanentemente todos os lançamentos da lixeira?',
      type: 'danger',
    });
    if (!result.confirmed) return;

    this.transactionApi.emptyTrash().subscribe({
      next: () => {
        this.toastService.show(
          'success',
          'Lixeira esvaziada',
          'Os lançamentos foram excluídos permanentemente.',
        );

        this.transactions.set({
          items: [],
          limit: this.LIMIT,
          offset: 0,
          total: 0,
        });
      },
      error: (error: iErrorResponse) => {
        this.apiErrorHandlerService.show(
          error,
          'Não foi possível esvaziar a lixeira',
          'Tivemos um problema ao esvaziar a lixeira. Tente novamente.',
        );
      },
    });
  }

  loadTrash(transaction?: DeletedTransaction): void {
    if (this.filterForm.invalid) {
      this.filterForm.markAllAsTouched();

      this.isLoading.set(false);

      if (transaction)
        this.transactions.update(prev => ({
          ...prev,
          total: prev.total - 1,
          items: prev.items.filter(t => t.id !== transaction.id),
        }));

      return;
    }

    this.isLoading.set(true);

    const { search, type, startDate, endDate } = this.filterForm.getRawValue();

    this.transactionApi
      .getAllDeleted({
        offset: this.offset(),
        limit: this.LIMIT,
        search: search?.trim() || undefined,
        type: type ?? undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      })
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: response => {
          if (response.items.length === 0 && response.total > 0 && this.offset() > 0) {
            this.offset.set(Math.max(0, this.offset() - this.LIMIT));
            this.loadTrash();
            return;
          }

          this.transactions.set(response);
        },
        error: (error: iErrorResponse) => {
          this.apiErrorHandlerService.show(
            error,
            'Não foi possível carregar a lixeira',
            'Tivemos um problema ao carregar os lançamentos excluídos. Tente novamente.',
          );
        },
      });
  }

  onPageChanged(offset: number) {
    this.offset.set(offset);
    this.loadTrash();
  }
}
