namespace Gafel.Application.UseCases.Transaction.Settle;

public interface ISettleTransactionUseCase
{
    Task Execute(Guid transactionId, SettleTransactionCommand request);
}
