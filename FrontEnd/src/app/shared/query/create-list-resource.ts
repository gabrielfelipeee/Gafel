import { computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, Params } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  combineLatest,
  EMPTY,
  finalize,
  map,
  merge,
  Observable,
  BehaviorSubject,
  shareReplay,
  switchMap,
  tap,
  withLatestFrom,
} from 'rxjs';
import { PagedResponse } from '../interfaces/paged-response.interface';
import { PAGINATION_CONFIG } from './constants/pagination-config.constant';
import { PaginationQuery } from '@shared/interfaces/pagination-query.interface';

export function createListResource<TFilters extends object, TItem>(config: {
  parser: (params: Params) => PaginationQuery<Partial<TFilters>>;
  fetch: (query: PaginationQuery<Partial<TFilters>>) => Observable<PagedResponse<TItem>>;
  refresh$?: Observable<void>;
}) {
  const router = inject(Router);
  const route = inject(ActivatedRoute);

  const query$ = route.queryParams.pipe(
    map(config.parser),
    shareReplay({ bufferSize: 1, refCount: true }),
  );
  const localFilters$ = new BehaviorSubject<Partial<TFilters>>({});
  const combinedQuery$ = combineLatest([query$, localFilters$]).pipe(
    map(([query, localFilters]) => ({
      ...query,
      filters: { ...query.filters, ...localFilters },
    })),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  const initialQuery = config.parser(route.snapshot.queryParams);
  const filters = toSignal(combinedQuery$.pipe(map(query => query.filters)), {
    initialValue: initialQuery.filters,
  });

  const pendingRequests = signal(0);
  const isLoading = computed(() => pendingRequests() > 0);

  const DEFAULT_RESPONSE: PagedResponse<TItem> = {
    items: [],
    offset: 0,
    limit: PAGINATION_CONFIG.DEFAULT_LIMIT,
    total: 0,
  };
  const response = toSignal(
    merge(
      combinedQuery$,
      config.refresh$?.pipe(
        withLatestFrom(combinedQuery$),
        map(([, query]) => query),
      ) ?? EMPTY,
    ).pipe(
      tap(() => pendingRequests.update(v => v + 1)),
      switchMap(query =>
        config.fetch(query).pipe(finalize(() => pendingRequests.update(v => v - 1))),
      ),
    ),
    {
      initialValue: DEFAULT_RESPONSE,
    },
  );

  function setFilters(filters: Partial<TFilters>) {
    router.navigate([], {
      relativeTo: route,
      queryParams: {
        ...filters,
        offset: 0,
      },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  function setLocalFilters(filters: Partial<TFilters>) {
    localFilters$.next(filters);

    if (config.parser(route.snapshot.queryParams).offset > 0) {
      router.navigate([], {
        relativeTo: route,
        queryParams: { offset: 0 },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    }
  }

  // helpers de paginação
  function patch(partial: Partial<PaginationQuery<TFilters>>) {
    router.navigate([], {
      relativeTo: route,
      queryParams: partial,
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  function setOffset(offset: number) {
    patch({ offset });
  }
  function setLimit(limit: number) {
    patch({ offset: 0, limit });
  }

  return {
    response,
    filters,
    isLoading,
    setOffset,
    setLimit,
    setFilters,
    setLocalFilters,
  };
}
