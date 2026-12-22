using Gafel.Domain.Dtos.QueryParams;
using Gafel.Domain.Enums;

namespace CommonTestUtilities.Dtos.QueryParams;

public class FilterDeletedTransactionQueryParamsBuilder
{
    public static FilterDeletedTransactionQueryParams Build()
    {
        return FakerFactory.Create<FilterDeletedTransactionQueryParams>()
            .RuleFor(x => x.Type, faker => faker.PickRandom<CategoryType>());
    }
}
