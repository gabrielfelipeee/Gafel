namespace Gafel.Application.UseCases.Transaction.Restore;

public interface IRestoreTransactionUseCase
{
    Task Execute(Guid transactionId);
}
