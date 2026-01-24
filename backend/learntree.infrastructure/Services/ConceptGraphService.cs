using learntree.application.DTOs.ConceptGraph;
using learntree.application.Interfaces;
using learntree.domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace learntree.infrastructure.Services;

public class ConceptGraphService : IConceptGraphService
{
    private readonly ApplicationDbContext _dbContext;
    private readonly ILogger<ConceptGraphService> _logger;

    public ConceptGraphService(ApplicationDbContext dbContext, ILogger<ConceptGraphService> logger)
    {
        _dbContext = dbContext;
        _logger = logger;
    }

    public async Task<IEnumerable<ConceptGraphResponse>> GetAllAsync(string userId, CancellationToken cancellationToken = default)
    {
        var conceptGraphs = await _dbContext.ConceptGraphs
            .Where(k => k.UserId == userId)
            .OrderByDescending(k => k.CreatedAt)
            .ToListAsync(cancellationToken);

        return conceptGraphs.Select(MapToResponse);
    }

    public async Task<ConceptGraphResponse?> GetByIdAsync(string id, string userId, CancellationToken cancellationToken = default)
    {
        var conceptGraph = await _dbContext.ConceptGraphs
            .FirstOrDefaultAsync(k => k.Id == id && k.UserId == userId, cancellationToken);

        return conceptGraph != null ? MapToResponse(conceptGraph) : null;
    }

    public async Task<ConceptGraphResponse?> UpdateAsync(string id, UpdateConceptGraphRequest request, string userId, CancellationToken cancellationToken = default)
    {
        var conceptGraph = await _dbContext.ConceptGraphs
            .FirstOrDefaultAsync(k => k.Id == id && k.UserId == userId, cancellationToken);

        if (conceptGraph == null)
        {
            return null;
        }

        if (request.Name != null)
        {
            conceptGraph.Name = request.Name;
        }

        if (request.UserPrompt != null)
        {
            conceptGraph.Metadata.UserPrompt = request.UserPrompt;
        }

        if (request.FieldTags != null)
        {
            conceptGraph.Metadata.FieldTags = request.FieldTags;
        }

        await _dbContext.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Updated concept graph {Id} for user {UserId}", id, userId);

        return MapToResponse(conceptGraph);
    }

    public async Task<bool> DeleteAsync(string id, string userId, CancellationToken cancellationToken = default)
    {
        var conceptGraph = await _dbContext.ConceptGraphs
            .FirstOrDefaultAsync(k => k.Id == id && k.UserId == userId, cancellationToken);

        if (conceptGraph == null)
        {
            return false;
        }

        _dbContext.ConceptGraphs.Remove(conceptGraph);
        await _dbContext.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Deleted concept graph {Id} for user {UserId}", id, userId);

        return true;
    }

    private static ConceptGraphResponse MapToResponse(ConceptGraph conceptGraph)
    {
        return new ConceptGraphResponse
        {
            Id = conceptGraph.Id,
            Name = conceptGraph.Name,
            UserPrompt = conceptGraph.Metadata.UserPrompt,
            FieldTags = conceptGraph.Metadata.FieldTags,
            CreatedAt = conceptGraph.CreatedAt,
            UpdatedAt = conceptGraph.UpdatedAt
        };
    }
}
