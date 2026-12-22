using FluentValidation;
using Gafel.Application.UseCases.Shared.Validators;
using Gafel.Domain.Dtos.QueryParams;
using Gafel.Domain.Resources;

namespace Gafel.Application.UseCases.Transaction.FilterDeleted;

public class FilterDeletedTransactionQueryParamsValidator : PaginationQueryParamsValidator<FilterDeletedTransactionQueryParams>
{
    public FilterDeletedTransactionQueryParamsValidator()
    {
        RuleFor(x => x.Search)
            .MaximumLength(100)
            .WithMessage(ResourceMessagesException.SEARCH_TEXT_TOO_LONG)
            .When(x => x.Search is not null);

        RuleFor(x => x.EndDate)
            .GreaterThanOrEqualTo(x => x.StartDate!.Value)
            .WithMessage(ResourceMessagesException.TRANSACTION_END_DATE_BEFORE_START_DATE)
            .When(x => x.StartDate.HasValue && x.EndDate.HasValue);

        RuleFor(x => x.EndDate)
            .Must((query, endDate) => !query.StartDate.HasValue || !endDate.HasValue || endDate.Value <= query.StartDate.Value.AddYears(1))
            .WithMessage(ResourceMessagesException.TRANSACTION_DATE_RANGE_EXCEEDS_ONE_YEAR);

        RuleFor(x => x.Type)
            .IsInEnum()
            .WithMessage(ResourceMessagesException.TYPE_INVALID)
            .When(x => x.Type.HasValue);
    }
}
