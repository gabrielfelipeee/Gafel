namespace Gafel.Domain.Repositories.Transaction;

public interface ITransactionWriteOnlyRepository
{
    Task Add(Entities.Transaction transaction);
    void Delete(Entities.Transaction transaction);
    void DeleteRange(IList<Entities.Transaction> transactions);
    Task PurgeDeleted(Entities.Person person);

    Task<int> PurgeDeletedOlderThan(DateTimeOffset cutoffDate, CancellationToken cancellationToken);
}
