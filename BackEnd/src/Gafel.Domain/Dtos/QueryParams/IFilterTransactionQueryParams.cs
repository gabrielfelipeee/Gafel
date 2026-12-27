using Gafel.Domain.Enums;

namespace Gafel.Domain.Dtos.QueryParams;

public interface IFilterTransactionQueryParams
{
    public string? Search { get; set; }

    public DateOnly? StartDate { get; set; }
    public DateOnly? EndDate { get; set; }

    public CategoryType? Type { get; set; }
}
