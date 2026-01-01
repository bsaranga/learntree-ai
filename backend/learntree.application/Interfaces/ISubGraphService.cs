namespace learntree.application.Interfaces;

public interface ISubGraphService
{
    /// <summary>
    /// Gets all subgraphs for the specified concept map.
    /// </summary>
    Task<IEnumerable<string>> GetSubGraphsRepresentationAsync(string conceptMapId, CancellationToken cancellationToken = default);
}
