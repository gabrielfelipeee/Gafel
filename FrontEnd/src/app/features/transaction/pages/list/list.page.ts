import { Component, effect, inject, signal } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import {
  heroBanknotes,
  heroBuildingLibrary,
  heroCheck,
  heroClock,
  heroDevicePhoneMobile,
  heroFunnel,
  heroListBullet,
  heroPencil,
  heroPlus,
  heroSquares2x2,
  heroTrash,
  heroWallet,
} from '@ng-icons/heroicons/outline';
import { ButtonComponent } from '@shared/components/button/button.component';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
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
import { TransactionFilters } from '@features/transaction/interfaces/transaction-filters.interface';
import { Transaction } from '@features/transaction/interfaces/transaction.interface';
import {
  TRANSACTION_LIMIT_OPTIONS,
  transactionQueryParser,
} from '@features/transaction/parsers/transaction-query.parser';
import { TransactionGridComponent } from './components/transaction-grid/transaction-grid.component';
import { TransactionListComponent } from './components/transaction-list/transaction-list.component';
import { DEFAULT_ACTION_BUTTONS } from '@shared/constants/action-buttons.constants';
import { ActionButton } from '@shared/interfaces/action-button.interface';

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
      heroListBullet,
      heroCheck,
      heroClock,
    }),
  ],
})
export class ListPage {
  readonly TRANSACTION_LIMIT_OPTIONS = TRANSACTION_LIMIT_OPTIONS;
  readonly DEFAULT_ACTION_BUTTONS = DEFAULT_ACTION_BUTTONS;

  private readonly router = inject(Router);
  private readonly transactionApi = inject(TransactionApi);
  private readonly refreshService = inject(RefreshService);
  private readonly confirmationModalService = inject(ConfirmationModalService);
  private readonly toastService = inject(ToastService);
  private readonly apiErrorHandlerService = inject(ApiErrorHandlerService);
  readonly breakpointObserverService = inject(BreakpointObserverService);
  readonly route = inject(ActivatedRoute);

  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly viewMode = signal<ViewMode>('list');

  readonly selectedTransactionIds = new Set<string>();

  private readonly transactionList = createListResource<TransactionFilters, Transaction>({
    parser: transactionQueryParser,
    fetch: ({ offset, limit, filters }) =>
      this.transactionApi.getAll({ limit, offset, ...filters }),
    refresh$: this.refreshService.on(REFRESH_KEYS.TRANSACTIONS),
  });
  readonly response = this.transactionList.response;
  readonly onOffsetChange = this.transactionList.setOffset;
  readonly onLimitChange = this.transactionList.setLimit;
  readonly isLoading = this.transactionList.isLoading;

  constructor() {
    effect(() => {
      if (!this.breakpointObserverService.isDesktop()) this.viewMode.set('grid');
    });
  }

  onTransactionSelectionChange(result: { id: string; selected: boolean }): void {
    if (result?.selected) this.selectedTransactionIds.add(result.id);
    else this.selectedTransactionIds.delete(result.id);
  }
  onAllTransactionsSelectionChange(selected: boolean): void {
    if (selected)
      this.response().items.forEach(transaction => this.selectedTransactionIds.add(transaction.id));
    else this.selectedTransactionIds.clear();
  }
  onToggleSettled(transaction: Transaction) {
    transaction.isSettled = !transaction.isSettled;
    console.log('Executou: ', transaction);
  }

  onViewModeChange(mode: ViewMode): void {
    this.viewMode.set(mode);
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
    const confirm = await this.confirmationModalService.show({
      title: 'Excluir lançamento',
      message: `Deseja realmente excluir o lançamento? Essa ação não poderá ser desfeita.`,
      type: 'danger',
    });

    if (!confirm) return;

    this.transactionApi.delete(transaction.id).subscribe({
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
}
