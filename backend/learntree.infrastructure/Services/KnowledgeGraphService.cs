using learntree.application.DTOs.KnowledgeGraph;
using learntree.application.Interfaces;
using learntree.domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace learntree.infrastructure.Services;

public class KnowledgeGraphService : IKnowledgeGraphService
{
    private readonly ApplicationDbContext _dbContext;
    private readonly ILogger<KnowledgeGraphService> _logger;

    public KnowledgeGraphService(ApplicationDbContext dbContext, ILogger<KnowledgeGraphService> logger)
    {
        _dbContext = dbContext;
        _logger = logger;
    }

    public async Task<IEnumerable<KnowledgeGraphResponse>> GetAllAsync(string userId, CancellationToken cancellationToken = default)
    {
        var knowledgeGraphs = await _dbContext.KnowledgeGraphs
            .Where(k => k.UserId == userId)
            .OrderByDescending(k => k.CreatedAt)
            .ToListAsync(cancellationToken);

        return knowledgeGraphs.Select(MapToResponse);
    }

    public async Task<KnowledgeGraphResponse?> GetByIdAsync(string id, string userId, CancellationToken cancellationToken = default)
    {
        var knowledgeGraph = await _dbContext.KnowledgeGraphs
            .FirstOrDefaultAsync(k => k.Id == id && k.UserId == userId, cancellationToken);

        return knowledgeGraph != null ? MapToResponse(knowledgeGraph) : null;
    }

    public async Task<KnowledgeGraphResponse?> UpdateAsync(string id, UpdateKnowledgeGraphRequest request, string userId, CancellationToken cancellationToken = default)
    {
        var knowledgeGraph = await _dbContext.KnowledgeGraphs
            .FirstOrDefaultAsync(k => k.Id == id && k.UserId == userId, cancellationToken);

        if (knowledgeGraph == null)
        {
            return null;
        }

        if (request.Name != null)
        {
            knowledgeGraph.Name = request.Name;
        }

        if (request.UserPrompt != null)
        {
            knowledgeGraph.Metadata.UserPrompt = request.UserPrompt;
        }

        if (request.FieldTags != null)
        {
            knowledgeGraph.Metadata.FieldTags = request.FieldTags;
        }

        await _dbContext.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Updated knowledge graph {Id} for user {UserId}", id, userId);

        return MapToResponse(knowledgeGraph);
    }

    public async Task<bool> DeleteAsync(string id, string userId, CancellationToken cancellationToken = default)
    {
        var knowledgeGraph = await _dbContext.KnowledgeGraphs
            .FirstOrDefaultAsync(k => k.Id == id && k.UserId == userId, cancellationToken);

        if (knowledgeGraph == null)
        {
            return false;
        }

        _dbContext.KnowledgeGraphs.Remove(knowledgeGraph);
        await _dbContext.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Deleted knowledge graph {Id} for user {UserId}", id, userId);

        return true;
    }

    public async Task<bool> IsInitializedAsync(string id, string userId, CancellationToken cancellationToken = default)
    {
        var knowledgeGraphExists = await _dbContext.KnowledgeGraphs
            .AnyAsync(k => k.Id == id && k.UserId == userId, cancellationToken);

        if (!knowledgeGraphExists)
        {
            return false;
        }

        return await _dbContext.KnowledgeGraphSubGraphs
            .AnyAsync(s => s.KnowledgeGraphId == id, cancellationToken);
    }

    private static KnowledgeGraphResponse MapToResponse(KnowledgeGraph knowledgeGraph)
    {
        return new KnowledgeGraphResponse
        {
            Id = knowledgeGraph.Id,
            Name = knowledgeGraph.Name,
            UserPrompt = knowledgeGraph.Metadata.UserPrompt,
            FieldTags = knowledgeGraph.Metadata.FieldTags,
            CreatedAt = knowledgeGraph.CreatedAt,
            UpdatedAt = knowledgeGraph.UpdatedAt
        };
    }
}
