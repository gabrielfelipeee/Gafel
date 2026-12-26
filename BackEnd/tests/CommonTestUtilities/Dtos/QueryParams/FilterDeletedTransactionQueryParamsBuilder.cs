using Gafel.Domain.Enums;
using Gafel.Application.UseCases.Transaction.FilterDeleted;

namespace CommonTestUtilities.Dtos.QueryParams;

public class FilterDeletedTransactionQueryParamsBuilder
{
    public static FilterDeletedTransactionQueryParams Build()
    {
        return FakerFactory.Create<FilterDeletedTransactionQueryParams>()
            .RuleFor(x => x.Type, faker => faker.PickRandom<CategoryType>());
    }
}
