using Gafel.Application.Exceptions;
using Gafel.Domain.Repositories.Person;
using Gafel.Domain.Repositories.Transaction;
using Gafel.Domain.Services.CurrentUser;

namespace Gafel.Application.UseCases.Transaction.PermanentlyDeleteAll;

public class PermanentlyDeleteAllTransactionUseCase : IPermanentlyDeleteAllTransactionUseCase
{
    private readonly ICurrentUser _currentUser;
    private readonly IPersonReadOnlyRepository _personReadOnlyRepository;
    private readonly ITransactionWriteOnlyRepository _transactionWriteOnlyRepository;

    public PermanentlyDeleteAllTransactionUseCase(
        ICurrentUser currentUser,
        IPersonReadOnlyRepository personReadOnlyRepository,
        ITransactionWriteOnlyRepository transactionWriteOnlyRepository
        )
    {
        _currentUser = currentUser;
        _personReadOnlyRepository = personReadOnlyRepository;
        _transactionWriteOnlyRepository = transactionWriteOnlyRepository;
    }

    public async Task Execute()
    {
        var currentUser = _currentUser.CurrentUser();
        var person = await _personReadOnlyRepository.GetByUserId(currentUser.Id) ?? throw new PersonNotFoundException();

        await _transactionWriteOnlyRepository.PurgeDeleted(person);
    }
}
