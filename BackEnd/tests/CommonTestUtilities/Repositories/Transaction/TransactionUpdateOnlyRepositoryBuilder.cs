using Gafel.Domain.Repositories.Transaction;
using Moq;

namespace CommonTestUtilities.Repositories.Transaction;

public class TransactionUpdateOnlyRepositoryBuilder
{
    private readonly Mock<ITransactionUpdateOnlyRepository> _repository;
    public TransactionUpdateOnlyRepositoryBuilder() => _repository = new Mock<ITransactionUpdateOnlyRepository>();

    public ITransactionUpdateOnlyRepository Build() => _repository.Object;

    public void GetById(Gafel.Domain.Entities.Person person, Gafel.Domain.Entities.Transaction transaction)
        => _repository.Setup(repository => repository.GetById(person, transaction.Id)).ReturnsAsync(transaction);

    public void GetByIdDeleted(Gafel.Domain.Entities.Person person, Gafel.Domain.Entities.Transaction transaction)
        => _repository.Setup(repository => repository.GetByIdDeleted(person, transaction.Id)).ReturnsAsync(transaction);

    public void GetByIds(Gafel.Domain.Entities.Person person, IList<Gafel.Domain.Entities.Transaction> transactions)
        => _repository.Setup(repository => repository.GetByIds(person, It.IsAny<IList<Guid>>())).ReturnsAsync(transactions);
}
