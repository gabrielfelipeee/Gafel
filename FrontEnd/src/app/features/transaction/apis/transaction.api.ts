import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import { PagedResponse } from '@shared/interfaces/paged-response.interface';
import { Transaction } from '../interfaces/transaction.interface';
import { TransactionFilters } from '../interfaces/transaction-filters.interface';
import { BatchDeleteResponse } from '@shared/interfaces/batch-delete-response.interface';
import { DeletedTransactionFilters } from '../interfaces/deleted-transaction-filters.interface';
import { DeletedTransaction } from '../interfaces/deleted-transaction.interface';

@Injectable({
  providedIn: 'root',
})
export class TransactionApi {
  private readonly baseUrl = `${environment.apiUrl}/transactions`;

  private readonly http = inject(HttpClient);

  getAll(filters: TransactionFilters): Observable<PagedResponse<Transaction>> {
    let params = new HttpParams().set('offset', filters.offset).set('limit', filters.limit);

    if (filters.search) params = params.set('search', filters.search);

    if (filters.startDate) params = params.set('startDate', filters.startDate);
    if (filters.endDate) params = params.set('endDate', filters.endDate);

    if (filters.sort !== undefined && filters.sort !== null)
      params = params.set('sort', filters.sort);

    if (filters.type !== undefined && filters.type !== null)
      params = params.set('type', filters.type);

    if (filters.isSettled !== undefined && filters.isSettled !== null)
      params = params.set('isSettled', filters.isSettled);

    if (filters.minimumAmount !== undefined && filters.minimumAmount !== null)
      params = params.set('minimumAmount', filters.minimumAmount);

    if (filters.maximumAmount !== undefined && filters.maximumAmount !== null)
      params = params.set('maximumAmount', filters.maximumAmount);

    if (filters.bankAccountId) params = params.set('bankAccountId', filters.bankAccountId);

    if (filters.categoryId) params = params.set('categoryId', filters.categoryId);

    return this.http.get<PagedResponse<Transaction>>(this.baseUrl, { params });
  }

  delete(id: string, softDelete = true): Observable<void> {
    const params = new HttpParams().set('softDelete', softDelete);

    return this.http.delete<void>(`${this.baseUrl}/${id}`, { params });
  }

  batchDelete(ids: string[], softDelete = true): Observable<BatchDeleteResponse | null> {
    return this.http.post<BatchDeleteResponse | null>(`${this.baseUrl}/batch-delete`, {
      ids,
      softDelete,
    });
  }

  getAllDeleted(filters: DeletedTransactionFilters): Observable<PagedResponse<DeletedTransaction>> {
    let params = new HttpParams().set('offset', filters.offset).set('limit', filters.limit);

    if (filters.search) params = params.set('search', filters.search);

    if (filters.startDate) params = params.set('startDate', filters.startDate);
    if (filters.endDate) params = params.set('endDate', filters.endDate);

    if (filters.type !== undefined && filters.type !== null)
      params = params.set('type', filters.type);

    return this.http.get<PagedResponse<DeletedTransaction>>(`${this.baseUrl}/trash`, { params });
  }

  restore(id: string): Observable<void> {
    return this.http.patch<void>(`${this.baseUrl}/trash/${id}/restore`, {});
  }

  permanentlyDelete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/trash/${id}`);
  }

  emptyTrash(): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/trash`);
  }

  settle(id: string, isSettled: boolean): Observable<void> {
    return this.http.patch<void>(`${this.baseUrl}/${id}`, { isSettled });
  }
}
