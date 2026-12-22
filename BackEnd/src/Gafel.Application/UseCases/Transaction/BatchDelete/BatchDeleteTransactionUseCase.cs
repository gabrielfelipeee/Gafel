using Gafel.Application.Exceptions;
using Gafel.Application.Extensions;
using Gafel.Application.UseCases.Shared.Commands;
using Gafel.Application.UseCases.Shared.Responses;
using Gafel.Application.UseCases.Shared.Validators;
using Gafel.Domain.Repositories;
using Gafel.Domain.Repositories.Person;
using Gafel.Domain.Repositories.Transaction;
using Gafel.Domain.Resources;
using Gafel.Domain.Services.CurrentUser;

namespace Gafel.Application.UseCases.Transaction.BatchDelete;

public class BatchDeleteTransactionUseCase : IBatchDeleteTransactionUseCase
{
    private readonly ICurrentUser _currentUser;
    private readonly IPersonReadOnlyRepository _personReadOnlyRepository;
    private readonly ITransactionUpdateOnlyRepository _transactionUpdateOnlyRepository;
    private readonly ITransactionWriteOnlyRepository _transactionWriteOnlyRepository;
    private readonly IUnitOfWork _unitOfWork;

    public BatchDeleteTransactionUseCase(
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

    public async Task<BatchDeleteResponse?> Execute(BatchDeleteCommand request)
    {
        Validate(request);

        var currentUser = _currentUser.CurrentUser();
        var person = await _personReadOnlyRepository.GetByUserId(currentUser.Id) ?? throw new PersonNotFoundException();

        var ids = request.Ids.Distinct().ToArray();

        var transactions = await _transactionUpdateOnlyRepository.GetByIds(person, ids);
        if (transactions.Count == 0)
            throw new NotFoundException(ResourceMessagesException.IDS_NOT_FOUND);

        var notFoundIds = ids.Except(transactions.Select(x => x.Id)).ToArray();

        if (request.SoftDelete)
        {
            DateTimeOffset deleteAt = DateTimeOffset.UtcNow;
            foreach (var transaction in transactions)
                transaction.DeletedAt = deleteAt;

            _transactionUpdateOnlyRepository.UpdateRange(transactions);
        }
        else
        {
            _transactionWriteOnlyRepository.DeleteRange(transactions);
        }
        await _unitOfWork.SaveChangesAsync();

        return notFoundIds.Length == 0
            ? null
            : new BatchDeleteResponse()
            {
                IdsNotFound = notFoundIds
            };
    }


    private static void Validate(BatchDeleteCommand request)
    {
        var result = new BatchDeleteValidator().Validate(request);

        if (!result.IsValid)
        {
            var errors = result.Errors.ToErrorsByPropertyDictionary();

            throw new ErrorOnValidationException(errors);
        }
    }
}
