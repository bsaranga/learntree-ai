using learntree.application.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace learntree.infrastructure.Services;

public class SubGraphService : ISubGraphService
{
    private readonly ApplicationDbContext _dbContext;
    private readonly ILogger<SubGraphService> _logger;

    public SubGraphService(ApplicationDbContext dbContext, ILogger<SubGraphService> logger)
    {
        _dbContext = dbContext;
        _logger = logger;
    }

    public async Task<IEnumerable<string>> GetSubGraphsRepresentationAsync(string knowledgeGraphId, CancellationToken cancellationToken = default)
    {
        var subGraphs = await _dbContext.KnowledgeGraphSubGraphs
            .Where(s => s.KnowledgeGraphId == knowledgeGraphId)
            .OrderBy(s => s.CreatedAt)
            .Select(s => s.GraphData)
            .ToListAsync(cancellationToken);

        _logger.LogDebug("Retrieved {Count} subgraphs for knowledge graph {KnowledgeGraphId}", subGraphs.Count, knowledgeGraphId);

        return subGraphs;
    }
}
