using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using learntree.domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace learntree.infrastructure.Services.Seeding;

/// <summary>
/// Seeds the ModelPricing table from a JSON file on application startup.
/// Uses SHA256 hashing to detect changes and avoid unnecessary database updates.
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
    /// Only updates if the file hash has changed since the last seed.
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
        var currentHash = ComputeSha256Hash(jsonContent);

        // Check if any existing record has the same hash (meaning file hasn't changed)
        var existingHash = await _dbContext.ModelPricings
            .Select(mp => mp.SourceFileHash)
            .FirstOrDefaultAsync(cancellationToken);

        if (existingHash == currentHash)
        {
            _logger.LogInformation("Model pricing JSON file unchanged (hash: {Hash}). Skipping seeding.", currentHash[..8]);
            return;
        }

        _logger.LogInformation("Model pricing JSON file changed. Seeding database...");

        var pricingData = JsonSerializer.Deserialize<List<ModelPricingJsonEntry>>(jsonContent, new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true
        });

        if (pricingData == null || pricingData.Count == 0)
        {
            _logger.LogWarning("Model pricing JSON file is empty or invalid. Skipping seeding.");
            return;
        }

        // Clear existing data and insert fresh data
        await _dbContext.ModelPricings.ExecuteDeleteAsync(cancellationToken);

        var modelPricings = pricingData.Select(entry => new ModelPricing
        {
            Id = Guid.NewGuid().ToString(),
            ModelName = entry.ModelName,
            ModelProvider = entry.ModelProvider,
            InputPricePerMillionTokens = entry.InputPricePerMillionTokens,
            OutputPricePerMillionTokens = entry.OutputPricePerMillionTokens,
            InputBatchPricePerMillionTokens = entry.InputBatchPricePerMillionTokens,
            OutputBatchPricePerMillionTokens = entry.OutputBatchPricePerMillionTokens,
            Enabled = entry.Enabled,
            SourceFileHash = currentHash
        }).ToList();

        await _dbContext.ModelPricings.AddRangeAsync(modelPricings, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Successfully seeded {Count} model pricing records with hash {Hash}.",
            modelPricings.Count, currentHash[..8]);
    }

    private static string GetJsonFilePath()
    {
        // Get the directory where the assembly is located
        var assemblyLocation = typeof(ModelPricingSeeder).Assembly.Location;
        var assemblyDirectory = Path.GetDirectoryName(assemblyLocation)!;

        return Path.Combine(assemblyDirectory, "Data", "model-pricing.json");
    }

    private static string ComputeSha256Hash(string content)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(content));
        return Convert.ToHexString(bytes).ToLowerInvariant();
    }

    /// <summary>
    /// DTO for deserializing JSON entries.
    /// </summary>
    private class ModelPricingJsonEntry
    {
        public string ModelName { get; set; } = null!;
        public string ModelProvider { get; set; } = null!;
        public decimal InputPricePerMillionTokens { get; set; }
        public decimal OutputPricePerMillionTokens { get; set; }
        public decimal? InputBatchPricePerMillionTokens { get; set; }
        public decimal? OutputBatchPricePerMillionTokens { get; set; }
        public bool Enabled { get; set; } = true;
    }
}
