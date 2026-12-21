namespace Gafel.Application.UseCases.Shared.Commands;

public class BatchDeleteCommand
{
    public IList<Guid> Ids { get; set; } = [];
}
