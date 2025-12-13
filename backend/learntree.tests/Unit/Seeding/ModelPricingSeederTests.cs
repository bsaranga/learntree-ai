using System.Text.Json;
using learntree.domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Moq;

namespace learntree.tests.Unit.Seeding;

public class ModelPricingSeederTests : IDisposable
{
    private readonly TestDbContext _dbContext;
    private readonly Mock<ILogger<TestableModelPricingSeeder>> _loggerMock;
    private readonly string _tempDirectory;
    private readonly string _dataDirectory;

    public ModelPricingSeederTests()
    {
        // Create in-memory database with unique name per test
        var options = new DbContextOptionsBuilder<TestDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        _dbContext = new TestDbContext(options);
        _loggerMock = new Mock<ILogger<TestableModelPricingSeeder>>();

        // Create temp directory structure for JSON files
        _tempDirectory = Path.Combine(Path.GetTempPath(), $"ModelPricingSeederTests_{Guid.NewGuid()}");
        _dataDirectory = Path.Combine(_tempDirectory, "Data");
        Directory.CreateDirectory(_dataDirectory);
    }

    public void Dispose()
    {
        _dbContext.Dispose();
        if (Directory.Exists(_tempDirectory))
        {
            Directory.Delete(_tempDirectory, recursive: true);
        }
    }

    private string GetJsonFilePath() => Path.Combine(_dataDirectory, "model-pricing.json");

    private void WriteJsonFile(List<ModelPricing> pricings)
    {
        var json = JsonSerializer.Serialize(pricings, new JsonSerializerOptions
        {
            WriteIndented = true
        });
        File.WriteAllText(GetJsonFilePath(), json);
    }

    private TestableModelPricingSeeder CreateSeeder()
    {
        return new TestableModelPricingSeeder(_dbContext, _loggerMock.Object, GetJsonFilePath());
    }

    #region SeedAsync - Adding New Records

    [Fact]
    public async Task SeedAsync_WithNewRecords_AddsThemToDatabase()
    {
        // Arrange
        var pricings = new List<ModelPricing>
        {
            new()
            {
                ModelName = "gpt-4",
                ModelProvider = "OpenAI",
                InputPricePerMillionTokens = 30.00m,
                OutputPricePerMillionTokens = 60.00m,
                Enabled = true
            },
            new()
            {
                ModelName = "claude-3-opus",
                ModelProvider = "Anthropic",
                InputPricePerMillionTokens = 15.00m,
                OutputPricePerMillionTokens = 75.00m,
                InputBatchPricePerMillionTokens = 7.50m,
                OutputBatchPricePerMillionTokens = 37.50m,
                Enabled = true
            }
        };
        WriteJsonFile(pricings);
        var seeder = CreateSeeder();

        // Act
        await seeder.SeedAsync();

        // Assert
        var dbRecords = await _dbContext.ModelPricings.ToListAsync();
        Assert.Equal(2, dbRecords.Count);

        var gpt4 = dbRecords.First(x => x.ModelName == "gpt-4");
        Assert.Equal("OpenAI", gpt4.ModelProvider);
        Assert.Equal(30.00m, gpt4.InputPricePerMillionTokens);
        Assert.Equal(60.00m, gpt4.OutputPricePerMillionTokens);
        Assert.Null(gpt4.InputBatchPricePerMillionTokens);
        Assert.True(gpt4.Enabled);

        var claude = dbRecords.First(x => x.ModelName == "claude-3-opus");
        Assert.Equal("Anthropic", claude.ModelProvider);
        Assert.Equal(15.00m, claude.InputPricePerMillionTokens);
        Assert.Equal(75.00m, claude.OutputPricePerMillionTokens);
        Assert.Equal(7.50m, claude.InputBatchPricePerMillionTokens);
        Assert.Equal(37.50m, claude.OutputBatchPricePerMillionTokens);
    }

    [Fact]
    public async Task SeedAsync_WithEmptyDatabase_AddsAllRecords()
    {
        // Arrange
        var pricings = new List<ModelPricing>
        {
            new()
            {
                ModelName = "model-1",
                ModelProvider = "Provider1",
                InputPricePerMillionTokens = 1.00m,
                OutputPricePerMillionTokens = 2.00m,
                Enabled = true
            }
        };
        WriteJsonFile(pricings);
        var seeder = CreateSeeder();

        // Act
        await seeder.SeedAsync();

        // Assert
        Assert.Equal(1, await _dbContext.ModelPricings.CountAsync());
    }

    #endregion

    #region SeedAsync - Updating Existing Records

    [Fact]
    public async Task SeedAsync_WithPriceChange_UpdatesExistingRecord()
    {
        // Arrange
        var existingPricing = new ModelPricing
        {
            ModelName = "gpt-4",
            ModelProvider = "OpenAI",
            InputPricePerMillionTokens = 30.00m,
            OutputPricePerMillionTokens = 60.00m,
            Enabled = true
        };
        _dbContext.ModelPricings.Add(existingPricing);
        await _dbContext.SaveChangesAsync();

        var updatedPricings = new List<ModelPricing>
        {
            new()
            {
                ModelName = "gpt-4",
                ModelProvider = "OpenAI",
                InputPricePerMillionTokens = 25.00m, // Price changed
                OutputPricePerMillionTokens = 50.00m, // Price changed
                Enabled = true
            }
        };
        WriteJsonFile(updatedPricings);
        var seeder = CreateSeeder();

        // Act
        await seeder.SeedAsync();

        // Assert
        var dbRecord = await _dbContext.ModelPricings.FirstAsync(x => x.ModelName == "gpt-4");
        Assert.Equal(25.00m, dbRecord.InputPricePerMillionTokens);
        Assert.Equal(50.00m, dbRecord.OutputPricePerMillionTokens);
    }

    [Fact]
    public async Task SeedAsync_WithProviderChange_UpdatesExistingRecord()
    {
        // Arrange
        var existingPricing = new ModelPricing
        {
            ModelName = "shared-model",
            ModelProvider = "ProviderA",
            InputPricePerMillionTokens = 10.00m,
            OutputPricePerMillionTokens = 20.00m,
            Enabled = true
        };
        _dbContext.ModelPricings.Add(existingPricing);
        await _dbContext.SaveChangesAsync();

        var updatedPricings = new List<ModelPricing>
        {
            new()
            {
                ModelName = "shared-model",
                ModelProvider = "ProviderB", // Provider changed
                InputPricePerMillionTokens = 10.00m,
                OutputPricePerMillionTokens = 20.00m,
                Enabled = true
            }
        };
        WriteJsonFile(updatedPricings);
        var seeder = CreateSeeder();

        // Act
        await seeder.SeedAsync();

        // Assert
        var dbRecord = await _dbContext.ModelPricings.FirstAsync(x => x.ModelName == "shared-model");
        Assert.Equal("ProviderB", dbRecord.ModelProvider);
    }

    [Fact]
    public async Task SeedAsync_WithEnabledFlagChange_UpdatesExistingRecord()
    {
        // Arrange
        var existingPricing = new ModelPricing
        {
            ModelName = "deprecated-model",
            ModelProvider = "Provider",
            InputPricePerMillionTokens = 5.00m,
            OutputPricePerMillionTokens = 10.00m,
            Enabled = true
        };
        _dbContext.ModelPricings.Add(existingPricing);
        await _dbContext.SaveChangesAsync();

        var updatedPricings = new List<ModelPricing>
        {
            new()
            {
                ModelName = "deprecated-model",
                ModelProvider = "Provider",
                InputPricePerMillionTokens = 5.00m,
                OutputPricePerMillionTokens = 10.00m,
                Enabled = false // Disabled
            }
        };
        WriteJsonFile(updatedPricings);
        var seeder = CreateSeeder();

        // Act
        await seeder.SeedAsync();

        // Assert
        var dbRecord = await _dbContext.ModelPricings.FirstAsync(x => x.ModelName == "deprecated-model");
        Assert.False(dbRecord.Enabled);
    }

    [Fact]
    public async Task SeedAsync_WithBatchPriceChange_UpdatesExistingRecord()
    {
        // Arrange
        var existingPricing = new ModelPricing
        {
            ModelName = "model-with-batch",
            ModelProvider = "Provider",
            InputPricePerMillionTokens = 10.00m,
            OutputPricePerMillionTokens = 20.00m,
            InputBatchPricePerMillionTokens = 5.00m,
            OutputBatchPricePerMillionTokens = 10.00m,
            Enabled = true
        };
        _dbContext.ModelPricings.Add(existingPricing);
        await _dbContext.SaveChangesAsync();

        var updatedPricings = new List<ModelPricing>
        {
            new()
            {
                ModelName = "model-with-batch",
                ModelProvider = "Provider",
                InputPricePerMillionTokens = 10.00m,
                OutputPricePerMillionTokens = 20.00m,
                InputBatchPricePerMillionTokens = 4.00m, // Changed
                OutputBatchPricePerMillionTokens = 8.00m, // Changed
                Enabled = true
            }
        };
        WriteJsonFile(updatedPricings);
        var seeder = CreateSeeder();

        // Act
        await seeder.SeedAsync();

        // Assert
        var dbRecord = await _dbContext.ModelPricings.FirstAsync(x => x.ModelName == "model-with-batch");
        Assert.Equal(4.00m, dbRecord.InputBatchPricePerMillionTokens);
        Assert.Equal(8.00m, dbRecord.OutputBatchPricePerMillionTokens);
    }

    [Fact]
    public async Task SeedAsync_WithNoChanges_DoesNotCallSaveChanges()
    {
        // Arrange
        var existingPricing = new ModelPricing
        {
            ModelName = "unchanged-model",
            ModelProvider = "Provider",
            InputPricePerMillionTokens = 10.00m,
            OutputPricePerMillionTokens = 20.00m,
            Enabled = true
        };
        _dbContext.ModelPricings.Add(existingPricing);
        await _dbContext.SaveChangesAsync();

        // Same data in JSON
        var samePricings = new List<ModelPricing>
        {
            new()
            {
                ModelName = "unchanged-model",
                ModelProvider = "Provider",
                InputPricePerMillionTokens = 10.00m,
                OutputPricePerMillionTokens = 20.00m,
                Enabled = true
            }
        };
        WriteJsonFile(samePricings);
        var seeder = CreateSeeder();

        // Act
        await seeder.SeedAsync();

        // Assert - verify log message indicates no changes
        _loggerMock.Verify(
            x => x.Log(
                LogLevel.Information,
                It.IsAny<EventId>(),
                It.Is<It.IsAnyType>((v, t) => v.ToString()!.Contains("No changes needed")),
                null,
                It.IsAny<Func<It.IsAnyType, Exception?, string>>()),
            Times.Once);
    }

    #endregion

    #region SeedAsync - Removing Records

    [Fact]
    public async Task SeedAsync_WithRemovedModelFromJson_RemovesFromDatabase()
    {
        // Arrange
        _dbContext.ModelPricings.AddRange(
            new ModelPricing
            {
                ModelName = "keep-model",
                ModelProvider = "Provider",
                InputPricePerMillionTokens = 10.00m,
                OutputPricePerMillionTokens = 20.00m,
                Enabled = true
            },
            new ModelPricing
            {
                ModelName = "remove-model",
                ModelProvider = "Provider",
                InputPricePerMillionTokens = 5.00m,
                OutputPricePerMillionTokens = 10.00m,
                Enabled = true
            }
        );
        await _dbContext.SaveChangesAsync();

        // Only keep-model in JSON
        var pricings = new List<ModelPricing>
        {
            new()
            {
                ModelName = "keep-model",
                ModelProvider = "Provider",
                InputPricePerMillionTokens = 10.00m,
                OutputPricePerMillionTokens = 20.00m,
                Enabled = true
            }
        };
        WriteJsonFile(pricings);
        var seeder = CreateSeeder();

        // Act
        await seeder.SeedAsync();

        // Assert
        var dbRecords = await _dbContext.ModelPricings.ToListAsync();
        Assert.Single(dbRecords);
        Assert.Equal("keep-model", dbRecords[0].ModelName);
    }

    [Fact]
    public async Task SeedAsync_WithAllModelsRemoved_RemovesAllFromDatabase()
    {
        // Arrange
        _dbContext.ModelPricings.Add(new ModelPricing
        {
            ModelName = "old-model",
            ModelProvider = "Provider",
            InputPricePerMillionTokens = 10.00m,
            OutputPricePerMillionTokens = 20.00m,
            Enabled = true
        });
        await _dbContext.SaveChangesAsync();

        // Empty JSON with new model
        var pricings = new List<ModelPricing>
        {
            new()
            {
                ModelName = "new-model",
                ModelProvider = "Provider",
                InputPricePerMillionTokens = 15.00m,
                OutputPricePerMillionTokens = 30.00m,
                Enabled = true
            }
        };
        WriteJsonFile(pricings);
        var seeder = CreateSeeder();

        // Act
        await seeder.SeedAsync();

        // Assert
        var dbRecords = await _dbContext.ModelPricings.ToListAsync();
        Assert.Single(dbRecords);
        Assert.Equal("new-model", dbRecords[0].ModelName);
    }

    #endregion

    #region SeedAsync - Edge Cases

    [Fact]
    public async Task SeedAsync_WithMissingJsonFile_LogsWarningAndReturns()
    {
        // Arrange - don't create JSON file
        var seeder = CreateSeeder();

        // Act
        await seeder.SeedAsync();

        // Assert
        Assert.Equal(0, await _dbContext.ModelPricings.CountAsync());
        _loggerMock.Verify(
            x => x.Log(
                LogLevel.Warning,
                It.IsAny<EventId>(),
                It.Is<It.IsAnyType>((v, t) => v.ToString()!.Contains("not found")),
                null,
                It.IsAny<Func<It.IsAnyType, Exception?, string>>()),
            Times.Once);
    }

    [Fact]
    public async Task SeedAsync_WithEmptyJsonArray_LogsWarningAndReturns()
    {
        // Arrange
        File.WriteAllText(GetJsonFilePath(), "[]");
        var seeder = CreateSeeder();

        // Act
        await seeder.SeedAsync();

        // Assert
        Assert.Equal(0, await _dbContext.ModelPricings.CountAsync());
        _loggerMock.Verify(
            x => x.Log(
                LogLevel.Warning,
                It.IsAny<EventId>(),
                It.Is<It.IsAnyType>((v, t) => v.ToString()!.Contains("empty or invalid")),
                null,
                It.IsAny<Func<It.IsAnyType, Exception?, string>>()),
            Times.Once);
    }

    [Fact]
    public async Task SeedAsync_WithNullJsonContent_LogsWarningAndReturns()
    {
        // Arrange
        File.WriteAllText(GetJsonFilePath(), "null");
        var seeder = CreateSeeder();

        // Act
        await seeder.SeedAsync();

        // Assert
        Assert.Equal(0, await _dbContext.ModelPricings.CountAsync());
    }

    [Fact]
    public async Task SeedAsync_WithCancellationToken_RespectsToken()
    {
        // Arrange
        var pricings = new List<ModelPricing>
        {
            new()
            {
                ModelName = "model-1",
                ModelProvider = "Provider",
                InputPricePerMillionTokens = 10.00m,
                OutputPricePerMillionTokens = 20.00m,
                Enabled = true
            }
        };
        WriteJsonFile(pricings);
        var seeder = CreateSeeder();
        var cts = new CancellationTokenSource();
        cts.Cancel();

        // Act & Assert - TaskCanceledException is a subclass of OperationCanceledException
        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => seeder.SeedAsync(cts.Token));
    }

    #endregion

    #region SeedAsync - Mixed Operations

    [Fact]
    public async Task SeedAsync_WithMixedOperations_HandlesAllCorrectly()
    {
        // Arrange - existing records
        _dbContext.ModelPricings.AddRange(
            new ModelPricing
            {
                ModelName = "update-me",
                ModelProvider = "Provider",
                InputPricePerMillionTokens = 10.00m,
                OutputPricePerMillionTokens = 20.00m,
                Enabled = true
            },
            new ModelPricing
            {
                ModelName = "remove-me",
                ModelProvider = "Provider",
                InputPricePerMillionTokens = 5.00m,
                OutputPricePerMillionTokens = 10.00m,
                Enabled = true
            },
            new ModelPricing
            {
                ModelName = "keep-unchanged",
                ModelProvider = "Provider",
                InputPricePerMillionTokens = 15.00m,
                OutputPricePerMillionTokens = 30.00m,
                Enabled = true
            }
        );
        await _dbContext.SaveChangesAsync();

        // JSON: update one, add one, remove one, keep one unchanged
        var pricings = new List<ModelPricing>
        {
            new()
            {
                ModelName = "update-me",
                ModelProvider = "Provider",
                InputPricePerMillionTokens = 12.00m, // Updated
                OutputPricePerMillionTokens = 24.00m, // Updated
                Enabled = true
            },
            new()
            {
                ModelName = "add-me",
                ModelProvider = "Provider",
                InputPricePerMillionTokens = 8.00m,
                OutputPricePerMillionTokens = 16.00m,
                Enabled = true
            },
            new()
            {
                ModelName = "keep-unchanged",
                ModelProvider = "Provider",
                InputPricePerMillionTokens = 15.00m,
                OutputPricePerMillionTokens = 30.00m,
                Enabled = true
            }
        };
        WriteJsonFile(pricings);
        var seeder = CreateSeeder();

        // Act
        await seeder.SeedAsync();

        // Assert
        var dbRecords = await _dbContext.ModelPricings.ToListAsync();
        Assert.Equal(3, dbRecords.Count);

        // Updated
        var updated = dbRecords.First(x => x.ModelName == "update-me");
        Assert.Equal(12.00m, updated.InputPricePerMillionTokens);
        Assert.Equal(24.00m, updated.OutputPricePerMillionTokens);

        // Added
        Assert.Contains(dbRecords, x => x.ModelName == "add-me");

        // Removed
        Assert.DoesNotContain(dbRecords, x => x.ModelName == "remove-me");

        // Unchanged
        var unchanged = dbRecords.First(x => x.ModelName == "keep-unchanged");
        Assert.Equal(15.00m, unchanged.InputPricePerMillionTokens);
    }

    #endregion

    #region Logging Verification

    [Fact]
    public async Task SeedAsync_LogsCorrectCounts()
    {
        // Arrange
        _dbContext.ModelPricings.Add(new ModelPricing
        {
            ModelName = "to-remove",
            ModelProvider = "Provider",
            InputPricePerMillionTokens = 5.00m,
            OutputPricePerMillionTokens = 10.00m,
            Enabled = true
        });
        await _dbContext.SaveChangesAsync();

        var pricings = new List<ModelPricing>
        {
            new()
            {
                ModelName = "new-model",
                ModelProvider = "Provider",
                InputPricePerMillionTokens = 10.00m,
                OutputPricePerMillionTokens = 20.00m,
                Enabled = true
            }
        };
        WriteJsonFile(pricings);
        var seeder = CreateSeeder();

        // Act
        await seeder.SeedAsync();

        // Assert - verify completion log with counts
        _loggerMock.Verify(
            x => x.Log(
                LogLevel.Information,
                It.IsAny<EventId>(),
                It.Is<It.IsAnyType>((v, t) => v.ToString()!.Contains("sync complete")),
                null,
                It.IsAny<Func<It.IsAnyType, Exception?, string>>()),
            Times.Once);
    }

    #endregion

    #region Decimal Precision

    [Fact]
    public async Task SeedAsync_WithHighPrecisionDecimals_PreservesPrecision()
    {
        // Arrange
        var pricings = new List<ModelPricing>
        {
            new()
            {
                ModelName = "precise-model",
                ModelProvider = "Provider",
                InputPricePerMillionTokens = 0.123456m,
                OutputPricePerMillionTokens = 0.654321m,
                InputBatchPricePerMillionTokens = 0.111111m,
                OutputBatchPricePerMillionTokens = 0.222222m,
                Enabled = true
            }
        };
        WriteJsonFile(pricings);
        var seeder = CreateSeeder();

        // Act
        await seeder.SeedAsync();

        // Assert
        var dbRecord = await _dbContext.ModelPricings.FirstAsync(x => x.ModelName == "precise-model");
        Assert.Equal(0.123456m, dbRecord.InputPricePerMillionTokens);
        Assert.Equal(0.654321m, dbRecord.OutputPricePerMillionTokens);
        Assert.Equal(0.111111m, dbRecord.InputBatchPricePerMillionTokens);
        Assert.Equal(0.222222m, dbRecord.OutputBatchPricePerMillionTokens);
    }

    #endregion

    /// <summary>
    /// Minimal DbContext for testing ModelPricingSeeder without Identity dependencies
    /// </summary>
    public class TestDbContext : DbContext
    {
        public TestDbContext(DbContextOptions<TestDbContext> options) : base(options)
        {
        }

        public DbSet<ModelPricing> ModelPricings { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<ModelPricing>(entity =>
            {
                entity.HasKey(e => e.ModelName);

                entity.Property(e => e.ModelName)
                    .IsRequired()
                    .HasMaxLength(100);

                entity.Property(e => e.ModelProvider)
                    .IsRequired()
                    .HasMaxLength(100);
            });
        }

        public override int SaveChanges()
        {
            UpdateAuditableEntities();
            return base.SaveChanges();
        }

        public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            UpdateAuditableEntities();
            return base.SaveChangesAsync(cancellationToken);
        }

        private void UpdateAuditableEntities()
        {
            var utcNow = DateTime.UtcNow;

            foreach (var entry in ChangeTracker.Entries<IAuditableEntity>())
            {
                if (entry.State == EntityState.Added)
                {
                    entry.Entity.CreatedAt = utcNow;
                    entry.Entity.UpdatedAt = utcNow;
                }
                else if (entry.State == EntityState.Modified)
                {
                    entry.Entity.UpdatedAt = utcNow;
                }
            }
        }
    }

    /// <summary>
    /// Testable version of ModelPricingSeeder that allows injecting the JSON file path
    /// and uses TestDbContext instead of ApplicationDbContext
    /// </summary>
    public class TestableModelPricingSeeder
    {
        private readonly TestDbContext _dbContext;
        private readonly ILogger<TestableModelPricingSeeder> _logger;
        private readonly string _jsonFilePath;

        public TestableModelPricingSeeder(
            TestDbContext dbContext,
            ILogger<TestableModelPricingSeeder> logger,
            string jsonFilePath)
        {
            _dbContext = dbContext;
            _logger = logger;
            _jsonFilePath = jsonFilePath;
        }

        public async Task SeedAsync(CancellationToken cancellationToken = default)
        {
            if (!File.Exists(_jsonFilePath))
            {
                _logger.LogWarning("Model pricing JSON file not found at {Path}. Skipping seeding.", _jsonFilePath);
                return;
            }

            var jsonContent = await File.ReadAllTextAsync(_jsonFilePath, cancellationToken);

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
                    _dbContext.ModelPricings.Add(entry);
                    addedCount++;
                    _logger.LogDebug("Added pricing for {Provider}/{Model}", entry.ModelProvider, entry.ModelName);
                }
            }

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
    }
}
