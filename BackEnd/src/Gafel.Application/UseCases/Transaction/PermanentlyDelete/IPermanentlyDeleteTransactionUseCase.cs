namespace Gafel.Application.UseCases.Transaction.PermanentlyDelete;

public interface IPermanentlyDeleteTransactionUseCase
{
    Task Execute(Guid transactionId);
}
