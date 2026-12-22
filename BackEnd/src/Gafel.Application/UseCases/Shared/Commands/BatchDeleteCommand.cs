namespace Gafel.Application.UseCases.Shared.Commands;

public class BatchDeleteCommand
{
    public bool SoftDelete { get; set; } = true;
    public IList<Guid> Ids { get; set; } = [];
}
