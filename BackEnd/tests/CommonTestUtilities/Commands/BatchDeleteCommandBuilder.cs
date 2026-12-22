using Gafel.Application.UseCases.Shared.Commands;

namespace CommonTestUtilities.Commands;

public class BatchDeleteCommandBuilder
{
    public static BatchDeleteCommand Build(uint count = 1, bool softDelete = true)
    {
        return FakerFactory.Create<BatchDeleteCommand>()
            .RuleFor(command => command.SoftDelete, () => softDelete)
            .FinishWith((faker, command) =>
            {
                for (int i = 0; i < count; i++)
                    command.Ids.Add(Guid.CreateVersion7());
            });
    }
}
