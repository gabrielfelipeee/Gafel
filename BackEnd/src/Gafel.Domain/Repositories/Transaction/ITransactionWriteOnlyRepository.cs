namespace Gafel.Domain.Repositories.Transaction;

public interface ITransactionWriteOnlyRepository
{
    Task Add(Entities.Transaction transaction);
    Task Delete(Guid transactionId);
    void DeleteRange(IList<Entities.Transaction> transactions);
}
