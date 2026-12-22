using Gafel.Application.Exceptions;
using Gafel.Application.Extensions;
using Gafel.Application.UseCases.Shared.Responses;
using Gafel.Domain.Dtos.QueryParams;
using Gafel.Domain.Repositories.Person;
using Gafel.Domain.Repositories.Transaction;
using Gafel.Domain.Services.CurrentUser;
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

        var (transactions, total) = await _transactionReadOnlyRepository.FilterDeleted(person: person, filters: query);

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
