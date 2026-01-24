using learntree.application.DTOs.ConceptGraph;

namespace learntree.application.Interfaces;

public interface IConceptGraphService
{
    /// <summary>
    /// Gets all concept graphs for the specified user.
    /// </summary>
    Task<IEnumerable<ConceptGraphResponse>> GetAllAsync(string userId, CancellationToken cancellationToken = default);

    /// <summary>
    /// Gets a single concept graph by ID for the specified user.
    /// </summary>
    Task<ConceptGraphResponse?> GetByIdAsync(string id, string userId, CancellationToken cancellationToken = default);

    /// <summary>
    /// Updates an existing concept graph.
    /// </summary>
    Task<ConceptGraphResponse?> UpdateAsync(string id, UpdateConceptGraphRequest request, string userId, CancellationToken cancellationToken = default);

    /// <summary>
    /// Deletes a concept graph.
    /// </summary>
    Task<bool> DeleteAsync(string id, string userId, CancellationToken cancellationToken = default);
}
