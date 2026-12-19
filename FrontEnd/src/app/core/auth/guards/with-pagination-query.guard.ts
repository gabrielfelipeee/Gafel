import { inject } from '@angular/core';
import { CanActivateFn, Params, Router } from '@angular/router';

const normalize = (params: Params): Record<string, string> =>
  Object.fromEntries(
    Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== null && v !== '')
      .map(([k, v]) => [k, String(v)])
      .sort(([a], [b]) => a.localeCompare(b)),
  );

export function withPaginationQueryGuard<TFilters>(config: {
  parser: (params: Params) => { offset: number; limit: number; filters: Partial<TFilters> };
}): CanActivateFn {
  return (route, state) => {
    const router = inject(Router);

    const { offset, limit, filters } = config.parser(route.queryParams);
    const expected = { offset, limit, ...filters };

    const changed =
      JSON.stringify(normalize(route.queryParams)) !== JSON.stringify(normalize(expected));

    if (changed) return router.createUrlTree([state.url.split('?')[0]], { queryParams: expected });

    return true;
  };
}
