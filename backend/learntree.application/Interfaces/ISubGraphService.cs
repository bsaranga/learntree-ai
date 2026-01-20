namespace learntree.application.Interfaces;

public interface ISubGraphService
{
    /// <summary>
    /// Gets all subgraphs for the specified knowledge graph.
    /// </summary>
    Task<IEnumerable<string>> GetSubGraphsRepresentationAsync(string knowledgeGraphId, CancellationToken cancellationToken = default);
}
