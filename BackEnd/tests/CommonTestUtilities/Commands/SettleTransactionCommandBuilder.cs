using Gafel.Application.UseCases.Transaction.Settle;

namespace CommonTestUtilities.Commands;

public class SettleTransactionCommandBuilder
{
    public static SettleTransactionCommand Build()
    {
        return FakerFactory.Create<SettleTransactionCommand>()
        .RuleFor(transaction => transaction.IsSettled, faker => faker.Random.Bool());
    }
}
