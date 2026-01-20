using learntree.application.DTOs.KnowledgeGraph;

namespace learntree.application.Interfaces;

public interface IKnowledgeGraphService
{
    /// <summary>
    /// Gets all knowledge graphs for the specified user.
    /// </summary>
    Task<IEnumerable<KnowledgeGraphResponse>> GetAllAsync(string userId, CancellationToken cancellationToken = default);

    /// <summary>
    /// Gets a single knowledge graph by ID for the specified user.
    /// </summary>
    Task<KnowledgeGraphResponse?> GetByIdAsync(string id, string userId, CancellationToken cancellationToken = default);

    /// <summary>
    /// Updates an existing knowledge graph.
    /// </summary>
    Task<KnowledgeGraphResponse?> UpdateAsync(string id, UpdateKnowledgeGraphRequest request, string userId, CancellationToken cancellationToken = default);

    /// <summary>
    /// Deletes a knowledge graph.
    /// </summary>
    Task<bool> DeleteAsync(string id, string userId, CancellationToken cancellationToken = default);

    /// <summary>
    /// Checks if a knowledge graph has been initialized with subgraph data.
    /// </summary>
    Task<bool> IsInitializedAsync(string id, string userId, CancellationToken cancellationToken = default);
}
