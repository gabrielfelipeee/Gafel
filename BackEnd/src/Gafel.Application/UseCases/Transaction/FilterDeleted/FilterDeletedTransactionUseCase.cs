using Gafel.Application.Exceptions;
using Gafel.Application.Extensions;
using Gafel.Application.UseCases.Shared.Responses;
using Gafel.Domain.Repositories.Person;
using Gafel.Domain.Repositories.Transaction;
using Gafel.Domain.Services.CurrentUser;
using Gafel.Domain.Dtos.QueryParams;
using Mapster;

namespace Gafel.Application.UseCases.Transaction.FilterDeleted;

public class FilterDeletedTransactionUseCase : IFilterDeletedTransactionUseCase
{
    private readonly ICurrentUser _currentUser;
    private readonly IPersonReadOnlyRepository _personReadOnlyRepository;
    private readonly ITransactionReadOnlyRepository _transactionReadOnlyRepository;

    public FilterDeletedTransactionUseCase(
        ICurrentUser currentUser,
        IPersonReadOnlyRepository personReadOnlyRepository,
        ITransactionReadOnlyRepository transactionReadOnlyRepository
        )
    {
        _currentUser = currentUser;
        _personReadOnlyRepository = personReadOnlyRepository;
        _transactionReadOnlyRepository = transactionReadOnlyRepository;
    }

    public async Task<PaginationResponse<DeletedTransactionResponse>> Execute(FilterDeletedTransactionQueryParams query)
    {
        Validate(query);

        var currentUser = _currentUser.CurrentUser();
        var person = await _personReadOnlyRepository.GetByUserId(currentUser.Id) ?? throw new PersonNotFoundException();

        DateTimeOffset? startDate = query.StartDate.HasValue ? BrazilTimeZone.ConvertToUtc(query.StartDate.Value) : null;
        DateTimeOffset? endDate = query.EndDate.HasValue ? BrazilTimeZone.ConvertToUtc(query.EndDate.Value.AddDays(1)) : null;

        var filters = new FilterDeletedTransactionDto()
        {
            Offset = query.Offset,
            Limit = query.Limit,
            Search = query.Search,
            Type = query.Type,
            StartDate = startDate,
            EndDate = endDate
        };

        var (transactions, total) = await _transactionReadOnlyRepository.FilterDeleted(person: person, filters: filters);

        return new()
        {
            Items = transactions.Adapt<IList<DeletedTransactionResponse>>(),
            Offset = query.Offset,
            Limit = query.Limit,
            Total = total
        };
    }

    private static void Validate(FilterDeletedTransactionQueryParams query)
    {
        var result = new FilterDeletedTransactionQueryParamsValidator().Validate(query);

        if (!result.IsValid)
        {
            var errors = result.Errors.ToErrorsByPropertyDictionary();

            throw new ErrorOnValidationException(errors);
        }
    }
}
