namespace Gafel.Domain.Repositories.Transaction;

public interface ITransactionUpdateOnlyRepository
{
    Task<Entities.Transaction?> GetById(Entities.Person person, Guid transactionId);
    Task<Entities.Transaction?> GetByIdDeleted(Entities.Person person, Guid transactionId);
    Task<IList<Entities.Transaction>> GetByIds(Entities.Person person, IList<Guid> transactionIds);
    void Update(Entities.Transaction transaction);
    void UpdateRange(IList<Entities.Transaction> transactions);
}
