using FluentValidation;
using Gafel.Application.UseCases.Shared.Commands;
using Gafel.Domain.Constants;
using Gafel.Domain.Resources;

namespace Gafel.Application.UseCases.Shared.Validators;

public class BatchDeleteValidator : AbstractValidator<BatchDeleteCommand>
{
    public BatchDeleteValidator()
    {
        RuleFor(x => x.Ids)
            .NotEmpty()
            .WithMessage(ResourceMessagesException.IDS_REQUIRED)
            .Must(ids => ids.Count <= 100)
            .WithMessage(ResourceMessagesException.IDS_MAX_ITEMS);

        RuleForEach(x => x.Ids)
            .NotEqual(Guid.Empty)
            .WithMessage(ResourceMessagesException.GUID_EMPTY);
    }
}
