using Gafel.Application.UseCases.Shared.Responses;
using Gafel.Application.UseCases.Transaction.Shared.Responses;

namespace Gafel.Application.UseCases.Transaction.FilterDeleted;

public class DeletedTransactionResponse
{
    public Guid Id { get; set; }
    public decimal Amount { get; set; }
    public DateTimeOffset DeletedAt { get; set; }
    public DateTimeOffset PurgeEligibleAt { get; set; }

    public CategoryResponse Category { get; set; } = default!;
    public TransactionBankAccountResponse BankAccount { get; set; } = default!;
}