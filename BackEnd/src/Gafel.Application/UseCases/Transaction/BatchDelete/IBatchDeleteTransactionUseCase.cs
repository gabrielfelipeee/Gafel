using Gafel.Application.UseCases.Shared.Commands;
using Gafel.Application.UseCases.Shared.Responses;

namespace Gafel.Application.UseCases.Transaction.BatchDelete;

public interface IBatchDeleteTransactionUseCase
{
    Task<BatchDeleteResponse?> Execute(BatchDeleteCommand request);
}
