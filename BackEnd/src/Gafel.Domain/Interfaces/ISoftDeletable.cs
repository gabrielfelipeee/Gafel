namespace Gafel.Domain.Interfaces;

public interface ISoftDeletable
{
    DateTimeOffset? DeletedAt { get; set; }
}