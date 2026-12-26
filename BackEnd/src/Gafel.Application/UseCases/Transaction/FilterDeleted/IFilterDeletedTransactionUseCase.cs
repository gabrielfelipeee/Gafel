using Gafel.Application.UseCases.Shared.Responses;

namespace Gafel.Application.UseCases.Transaction.FilterDeleted;

public interface IFilterDeletedTransactionUseCase
{
    Task<PaginationResponse<DeletedTransactionResponse>> Execute(FilterDeletedTransactionQueryParams query);
}
