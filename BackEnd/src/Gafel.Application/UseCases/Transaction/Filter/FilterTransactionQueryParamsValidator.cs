using FluentValidation;
using Gafel.Application.UseCases.Shared.Validators;
using Gafel.Application.UseCases.Transaction.Shared.Validators;
using Gafel.Domain.Constants;
using Gafel.Domain.Dtos.QueryParams;
using Gafel.Domain.Resources;

namespace Gafel.Application.UseCases.Transaction.Filter;

public class FilterTransactionQueryParamsValidator : PaginationQueryParamsValidator<FilterTransactionQueryParams>
{
    public FilterTransactionQueryParamsValidator()
    {
        Include(new FilterTransactionValidator());

        RuleFor(x => x.MinimumAmount)
            .InclusiveBetween(DomainRules.MinimumTransactionAmount, DomainRules.MaximumMoneyAmount)
            .WithMessage(ResourceMessagesException.TRANSACTION_MINIMUM_AMOUNT_OUT_OF_RANGE)
            .When(x => x.MinimumAmount.HasValue);

        RuleFor(x => x.MinimumAmount)
            .LessThanOrEqualTo(x => x.MaximumAmount!.Value)
            .WithMessage(ResourceMessagesException.TRANSACTION_MINIMUM_AMOUNT_GREATER_THAN_MAXIMUM)
            .When(x => x.MinimumAmount.HasValue && x.MaximumAmount.HasValue);

        RuleFor(x => x.MaximumAmount)
            .InclusiveBetween(DomainRules.MinimumTransactionAmount, DomainRules.MaximumMoneyAmount)
            .WithMessage(ResourceMessagesException.TRANSACTION_MAXIMUM_AMOUNT_OUT_OF_RANGE)
            .When(x => x.MaximumAmount.HasValue);

        RuleFor(x => x.BankAccountId)
            .NotEqual(Guid.Empty)
            .WithMessage(ResourceMessagesException.ID_INVALID)
            .When(x => x.BankAccountId.HasValue);

        RuleFor(x => x.CategoryId)
            .NotEqual(Guid.Empty)
            .WithMessage(ResourceMessagesException.ID_INVALID)
            .When(x => x.CategoryId.HasValue);

        RuleFor(x => x.Sort)
            .IsInEnum()
            .WithMessage(ResourceMessagesException.SORT_INVALID);
    }
}
