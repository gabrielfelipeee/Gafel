using Gafel.Application.Exceptions;
using Gafel.Domain.Repositories;
using Gafel.Domain.Repositories.Person;
using Gafel.Domain.Repositories.Transaction;
using Gafel.Domain.Resources;
using Gafel.Domain.Services.CurrentUser;

namespace Gafel.Application.UseCases.Transaction.Restore;

public class RestoreTransactionUseCase : IRestoreTransactionUseCase
{
    private readonly ICurrentUser _currentUser;
    private readonly IPersonReadOnlyRepository _personReadOnlyRepository;
    private readonly ITransactionUpdateOnlyRepository _transactionUpdateOnlyRepository;
    private readonly IUnitOfWork _unitOfWork;

    public RestoreTransactionUseCase(
        ICurrentUser currentUser,
        IPersonReadOnlyRepository personReadOnlyRepository,
        ITransactionUpdateOnlyRepository transactionUpdateOnlyRepository,
        IUnitOfWork unitOfWork)
    {
        _currentUser = currentUser;
        _personReadOnlyRepository = personReadOnlyRepository;
        _transactionUpdateOnlyRepository = transactionUpdateOnlyRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task Execute(Guid transactionId)
    {
        var currentUser = _currentUser.CurrentUser();
        var person = await _personReadOnlyRepository.GetByUserId(currentUser.Id) ?? throw new PersonNotFoundException();

        var transaction = await _transactionUpdateOnlyRepository.GetByIdDeleted(person, transactionId)
            ?? throw new NotFoundException(ResourceMessagesException.TRANSACTION_NOT_FOUND);

        transaction.DeletedAt = null;

        _transactionUpdateOnlyRepository.Update(transaction);
        await _unitOfWork.SaveChangesAsync();
    }
}
