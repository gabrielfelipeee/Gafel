namespace Gafel.Domain.Repositories.Transaction;

public interface ITransactionWriteOnlyRepository
{
    Task Add(Entities.Transaction transaction);
    Task Delete(Guid transactionId);
    Task DeleteRange(IList<Guid> transactionIds);
}
