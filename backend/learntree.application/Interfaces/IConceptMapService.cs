using learntree.application.DTOs.ConceptMap;

namespace learntree.application.Interfaces;

public interface IConceptMapService
{
    /// <summary>
    /// Gets all concept maps for the specified user.
    /// </summary>
    Task<IEnumerable<ConceptMapResponse>> GetAllAsync(string userId, CancellationToken cancellationToken = default);

    /// <summary>
    /// Gets a single concept map by ID for the specified user.
    /// </summary>
    Task<ConceptMapResponse?> GetByIdAsync(string id, string userId, CancellationToken cancellationToken = default);

    /// <summary>
    /// Updates an existing concept map.
    /// </summary>
    Task<ConceptMapResponse?> UpdateAsync(string id, UpdateConceptMapRequest request, string userId, CancellationToken cancellationToken = default);

    /// <summary>
    /// Deletes a concept map.
    /// </summary>
    Task<bool> DeleteAsync(string id, string userId, CancellationToken cancellationToken = default);

    /// <summary>
    /// Checks if a concept map has been initialized with subgraph data.
    /// </summary>
    Task<bool> IsInitializedAsync(string id, string userId, CancellationToken cancellationToken = default);
}
