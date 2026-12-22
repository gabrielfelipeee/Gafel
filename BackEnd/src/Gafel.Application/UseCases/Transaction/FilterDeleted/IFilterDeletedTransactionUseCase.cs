using Gafel.Application.UseCases.Shared.Responses;
using Gafel.Domain.Dtos.QueryParams;

namespace Gafel.Application.UseCases.Transaction.FilterDeleted;

public interface IFilterDeletedTransactionUseCase
{
    Task<PaginationResponse<DeletedTransactionResponse>> Execute(FilterDeletedTransactionQueryParams query);
}
