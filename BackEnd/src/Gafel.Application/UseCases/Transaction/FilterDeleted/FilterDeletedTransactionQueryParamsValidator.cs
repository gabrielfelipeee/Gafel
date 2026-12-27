using Gafel.Application.UseCases.Shared.Validators;
using Gafel.Application.UseCases.Transaction.Shared.Validators;

namespace Gafel.Application.UseCases.Transaction.FilterDeleted;

public class FilterDeletedTransactionQueryParamsValidator : PaginationQueryParamsValidator<FilterDeletedTransactionQueryParams>
{
    public FilterDeletedTransactionQueryParamsValidator() => Include(new FilterTransactionValidator());
}