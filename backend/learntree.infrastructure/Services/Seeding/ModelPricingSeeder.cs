using System.Text.Json;
using learntree.domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace learntree.infrastructure.Services.Seeding;

/// <summary>
/// Seeds the ModelPricing table from a JSON file on application startup.
/// Compares pricing values and updates only when they differ.
/// </summary>
public class ModelPricingSeeder
{
    private readonly ApplicationDbContext _dbContext;
    private readonly ILogger<ModelPricingSeeder> _logger;

    public ModelPricingSeeder(ApplicationDbContext dbContext, ILogger<ModelPricingSeeder> logger)
    {
        _dbContext = dbContext;
        _logger = logger;
    }

    /// <summary>
    /// Seeds the ModelPricing table from the specified JSON file.
    /// ModelName is unique - updates pricing columns and provider if changed.
    /// </summary>
    public async Task SeedAsync(CancellationToken cancellationToken = default)
    {
        var jsonFilePath = GetJsonFilePath();

        if (!File.Exists(jsonFilePath))
        {
            _logger.LogWarning("Model pricing JSON file not found at {Path}. Skipping seeding.", jsonFilePath);
            return;
        }

        var jsonContent = await File.ReadAllTextAsync(jsonFilePath, cancellationToken);

        var pricingFromJson = JsonSerializer.Deserialize<List<ModelPricing>>(jsonContent, new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true
        });

        if (pricingFromJson == null || pricingFromJson.Count == 0)
        {
            _logger.LogWarning("Model pricing JSON file is empty or invalid. Skipping seeding.");
            return;
        }

        _logger.LogInformation("Syncing model pricing from JSON file...");

        // Load all existing records into memory
        var existingRecords = await _dbContext.ModelPricings.ToListAsync(cancellationToken);
        var existingByModelName = existingRecords.ToDictionary(mp => mp.ModelName, mp => mp);

        var jsonModelNames = new HashSet<string>();
        var addedCount = 0;
        var updatedCount = 0;

        foreach (var entry in pricingFromJson)
        {
            jsonModelNames.Add(entry.ModelName);

            if (existingByModelName.TryGetValue(entry.ModelName, out var existing))
            {
                // Check if pricing columns or provider changed
                var hasChanges = existing.ModelProvider != entry.ModelProvider ||
                                 existing.InputPricePerMillionTokens != entry.InputPricePerMillionTokens ||
                                 existing.OutputPricePerMillionTokens != entry.OutputPricePerMillionTokens ||
                                 existing.InputBatchPricePerMillionTokens != entry.InputBatchPricePerMillionTokens ||
                                 existing.OutputBatchPricePerMillionTokens != entry.OutputBatchPricePerMillionTokens ||
                                 existing.Enabled != entry.Enabled;

                if (hasChanges)
                {
                    existing.ModelProvider = entry.ModelProvider;
                    existing.InputPricePerMillionTokens = entry.InputPricePerMillionTokens;
                    existing.OutputPricePerMillionTokens = entry.OutputPricePerMillionTokens;
                    existing.InputBatchPricePerMillionTokens = entry.InputBatchPricePerMillionTokens;
                    existing.OutputBatchPricePerMillionTokens = entry.OutputBatchPricePerMillionTokens;
                    existing.Enabled = entry.Enabled;
                    updatedCount++;
                    _logger.LogDebug("Updated pricing for {Provider}/{Model}", entry.ModelProvider, entry.ModelName);
                }
            }
            else
            {
                // Add new record - CreatedAt and UpdatedAt will be set by DbContext on save
                _dbContext.ModelPricings.Add(entry);
                addedCount++;
                _logger.LogDebug("Added pricing for {Provider}/{Model}", entry.ModelProvider, entry.ModelName);
            }
        }

        // Remove records that are no longer in the JSON file
        var removedCount = 0;
        foreach (var existing in existingRecords)
        {
            if (!jsonModelNames.Contains(existing.ModelName))
            {
                _dbContext.ModelPricings.Remove(existing);
                removedCount++;
                _logger.LogDebug("Removed pricing for {Provider}/{Model}", existing.ModelProvider, existing.ModelName);
            }
        }

        if (addedCount > 0 || updatedCount > 0 || removedCount > 0)
        {
            await _dbContext.SaveChangesAsync(cancellationToken);
            _logger.LogInformation(
                "Model pricing sync complete. Added: {Added}, Updated: {Updated}, Removed: {Removed}, Total: {Total}",
                addedCount, updatedCount, removedCount, pricingFromJson.Count);
        }
        else
        {
            _logger.LogInformation("Model pricing is up to date. No changes needed.");
        }
    }

    private static string GetJsonFilePath()
    {
        // Get the directory where the assembly is located
        var assemblyLocation = typeof(ModelPricingSeeder).Assembly.Location;
        var assemblyDirectory = Path.GetDirectoryName(assemblyLocation)!;

        return Path.Combine(assemblyDirectory, "Data", "model-pricing.json");
    }
}
