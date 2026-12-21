using Gafel.Domain.Resources;

namespace Gafel.Application.UseCases.Shared.Responses;

/// <summary>
/// Representa a resposta da exclusão em lote quando alguns IDs não são encontrados.
/// Os demais itens encontrados são excluídos normalmente.
/// </summary>
public class BatchDeleteResponse(string? message = null)
{
    public string Message { get; } = string.IsNullOrWhiteSpace(message) ? ResourceMessagesException.PARTIAL_IDS_NOT_FOUND : message;
    public IList<Guid> IdsNotFound { get; set; } = [];
}
