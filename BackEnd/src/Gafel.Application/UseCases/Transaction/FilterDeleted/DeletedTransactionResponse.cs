namespace Gafel.Application.UseCases.Transaction.FilterDeleted;

public class DeletedTransactionResponse
{
    public Guid Id { get; set; }
    public decimal Amount { get; set; }
    public DateTimeOffset DeletedAt { get; set; }

    public string BankAccountName { get; set; } = string.Empty;
    public string CategoryName { get; set; } = string.Empty;
}