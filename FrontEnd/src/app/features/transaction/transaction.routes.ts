import { Routes } from '@angular/router';
import { withPaginationQueryGuard } from '@core/auth/guards/with-pagination-query.guard';
import { transactionQueryParser } from './parsers/transaction-query.parser';

export const TRANSACTION_ROUTES: Routes = [
  {
    path: 'lancamentos',
    loadComponent: () => import('./pages/list/list.page').then(m => m.ListPage),
    canActivate: [withPaginationQueryGuard({ parser: transactionQueryParser })],
  },
];
