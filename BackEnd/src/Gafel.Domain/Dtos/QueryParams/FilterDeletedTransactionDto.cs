using Gafel.Domain.Enums;

namespace Gafel.Domain.Dtos.QueryParams;

public record FilterDeletedTransactionDto : PaginationQueryParams
{
    public string? Search { get; set; }

    public DateTimeOffset? StartDate { get; set; }
    public DateTimeOffset? EndDate { get; set; }

    public CategoryType? Type { get; set; }
}
