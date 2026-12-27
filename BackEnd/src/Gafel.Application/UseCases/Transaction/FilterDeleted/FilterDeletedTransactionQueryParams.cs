using Gafel.Domain.Dtos.QueryParams;
using Gafel.Domain.Enums;

namespace Gafel.Application.UseCases.Transaction.FilterDeleted;

public record FilterDeletedTransactionQueryParams : PaginationQueryParams, IFilterTransactionQueryParams
{
    public string? Search { get; set; }

    public DateOnly? StartDate { get; set; }
    public DateOnly? EndDate { get; set; }

    public CategoryType? Type { get; set; }
}
