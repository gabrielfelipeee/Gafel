using Gafel.Domain.Enums;

namespace Gafel.Domain.Dtos.QueryParams;

public record FilterDeletedTransactionQueryParams : PaginationQueryParams
{
    public string? Search { get; set; }

    public DateOnly? StartDate { get; set; }
    public DateOnly? EndDate { get; set; }

    public CategoryType? Type { get; set; }
}
