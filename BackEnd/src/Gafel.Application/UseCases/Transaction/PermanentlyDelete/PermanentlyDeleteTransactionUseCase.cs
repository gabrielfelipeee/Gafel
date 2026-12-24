using Gafel.Application.Exceptions;
using Gafel.Domain.Repositories;
using Gafel.Domain.Repositories.Person;
using Gafel.Domain.Repositories.Transaction;
using Gafel.Domain.Resources;
using Gafel.Domain.Services.CurrentUser;

namespace Gafel.Application.UseCases.Transaction.PermanentlyDelete;

public class PermanentlyDeleteTransactionUseCase : IPermanentlyDeleteTransactionUseCase
{
    private readonly ICurrentUser _currentUser;
    private readonly IPersonReadOnlyRepository _personReadOnlyRepository;
    private readonly ITransactionUpdateOnlyRepository _transactionUpdateOnlyRepository;
    private readonly ITransactionWriteOnlyRepository _transactionWriteOnlyRepository;
    private readonly IUnitOfWork _unitOfWork;

    public PermanentlyDeleteTransactionUseCase(
        ICurrentUser currentUser,
        IPersonReadOnlyRepository personReadOnlyRepository,
        ITransactionUpdateOnlyRepository transactionUpdateOnlyRepository,
        ITransactionWriteOnlyRepository transactionWriteOnlyRepository,
        IUnitOfWork unitOfWork)
    {
        _currentUser = currentUser;
        _personReadOnlyRepository = personReadOnlyRepository;
        _transactionUpdateOnlyRepository = transactionUpdateOnlyRepository;
        _transactionWriteOnlyRepository = transactionWriteOnlyRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task Execute(Guid transactionId)
    {
        var currentUser = _currentUser.CurrentUser();
        var person = await _personReadOnlyRepository.GetByUserId(currentUser.Id) ?? throw new PersonNotFoundException();

        var transaction = await _transactionUpdateOnlyRepository.GetByIdDeleted(person, transactionId)
            ?? throw new NotFoundException(ResourceMessagesException.TRANSACTION_NOT_FOUND);

        _transactionWriteOnlyRepository.Delete(transaction);
        await _unitOfWork.SaveChangesAsync();
    }
}
