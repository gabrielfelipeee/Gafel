export interface PaginationQuery<TFilters> {
  offset: number;
  limit: number;
  filters: TFilters;
}
