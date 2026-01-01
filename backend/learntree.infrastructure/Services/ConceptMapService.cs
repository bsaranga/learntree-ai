using learntree.application.DTOs.ConceptMap;
using learntree.application.Interfaces;
using learntree.domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace learntree.infrastructure.Services;

public class ConceptMapService : IConceptMapService
{
    private readonly ApplicationDbContext _dbContext;
    private readonly ILogger<ConceptMapService> _logger;

    public ConceptMapService(ApplicationDbContext dbContext, ILogger<ConceptMapService> logger)
    {
        _dbContext = dbContext;
        _logger = logger;
    }

    public async Task<IEnumerable<ConceptMapResponse>> GetAllAsync(string userId, CancellationToken cancellationToken = default)
    {
        var conceptMaps = await _dbContext.ConceptMaps
            .Where(c => c.UserId == userId)
            .OrderByDescending(c => c.CreatedAt)
            .ToListAsync(cancellationToken);

        return conceptMaps.Select(MapToResponse);
    }

    public async Task<ConceptMapResponse?> GetByIdAsync(string id, string userId, CancellationToken cancellationToken = default)
    {
        var conceptMap = await _dbContext.ConceptMaps
            .FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId, cancellationToken);

        return conceptMap != null ? MapToResponse(conceptMap) : null;
    }

    public async Task<ConceptMapResponse?> UpdateAsync(string id, UpdateConceptMapRequest request, string userId, CancellationToken cancellationToken = default)
    {
        var conceptMap = await _dbContext.ConceptMaps
            .FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId, cancellationToken);

        if (conceptMap == null)
        {
            return null;
        }

        if (request.Name != null)
        {
            conceptMap.Name = request.Name;
        }

        if (request.UserPrompt != null)
        {
            conceptMap.Metadata.UserPrompt = request.UserPrompt;
        }

        if (request.FieldTags != null)
        {
            conceptMap.Metadata.FieldTags = request.FieldTags;
        }

        await _dbContext.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Updated concept map {Id} for user {UserId}", id, userId);

        return MapToResponse(conceptMap);
    }

    public async Task<bool> DeleteAsync(string id, string userId, CancellationToken cancellationToken = default)
    {
        var conceptMap = await _dbContext.ConceptMaps
            .FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId, cancellationToken);

        if (conceptMap == null)
        {
            return false;
        }

        _dbContext.ConceptMaps.Remove(conceptMap);
        await _dbContext.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Deleted concept map {Id} for user {UserId}", id, userId);

        return true;
    }

    public async Task<bool> IsInitializedAsync(string id, string userId, CancellationToken cancellationToken = default)
    {
        var conceptMapExists = await _dbContext.ConceptMaps
            .AnyAsync(c => c.Id == id && c.UserId == userId, cancellationToken);

        if (!conceptMapExists)
        {
            return false;
        }

        return await _dbContext.ConceptMapSubGraph
            .AnyAsync(s => s.ConceptMapId == id, cancellationToken);
    }

    private static ConceptMapResponse MapToResponse(ConceptMap conceptMap)
    {
        return new ConceptMapResponse
        {
            Id = conceptMap.Id,
            Name = conceptMap.Name,
            UserPrompt = conceptMap.Metadata.UserPrompt,
            FieldTags = conceptMap.Metadata.FieldTags,
            CreatedAt = conceptMap.CreatedAt,
            UpdatedAt = conceptMap.UpdatedAt
        };
    }
}
