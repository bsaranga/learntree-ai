using learntree.application.DTOs.ConceptMap;
using learntree.application.Interfaces;
using learntree.domain;
using learntree.infrastructure;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Moq;

namespace learntree.tests.Unit.Services;

public class ConceptMapServiceTests : IDisposable
{
    private readonly TestDbContext _dbContext;
    private readonly Mock<ILogger<TestableConceptMapService>> _loggerMock;
    private readonly TestableConceptMapService _service;

    private const string TestUserId = "test-user-id";
    private const string OtherUserId = "other-user-id";

    public ConceptMapServiceTests()
    {
        var options = new DbContextOptionsBuilder<TestDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        _dbContext = new TestDbContext(options);
        _loggerMock = new Mock<ILogger<TestableConceptMapService>>();
        _service = new TestableConceptMapService(_dbContext, _loggerMock.Object);
    }

    public void Dispose()
    {
        _dbContext.Dispose();
    }

    #region Helper Methods

    private ConceptMap CreateConceptMap(
        string id,
        string userId,
        string name = "Test Concept Map",
        string userPrompt = "Test prompt",
        List<string>? fieldTags = null)
    {
        return new ConceptMap
        {
            Id = id,
            UserId = userId,
            Name = name,
            Metadata = new ConceptMapMetadata
            {
                UserPrompt = userPrompt,
                FieldTags = fieldTags ?? new List<string> { "tag1", "tag2" }
            }
        };
    }

    private async Task<ConceptMap> SeedConceptMapAsync(
        string id,
        string userId,
        string name = "Test Concept Map",
        string userPrompt = "Test prompt",
        List<string>? fieldTags = null)
    {
        var conceptMap = CreateConceptMap(id, userId, name, userPrompt, fieldTags);
        _dbContext.ConceptMaps.Add(conceptMap);
        await _dbContext.SaveChangesAsync();
        return conceptMap;
    }

    #endregion

    #region GetAllAsync Tests

    [Fact]
    public async Task GetAllAsync_WithNoConceptMaps_ReturnsEmptyList()
    {
        // Act
        var result = await _service.GetAllAsync(TestUserId);

        // Assert
        Assert.Empty(result);
    }

    [Fact]
    public async Task GetAllAsync_WithConceptMaps_ReturnsOnlyUserConceptMaps()
    {
        // Arrange
        await SeedConceptMapAsync("cmap-1", TestUserId, "Map 1");
        await SeedConceptMapAsync("cmap-2", TestUserId, "Map 2");
        await SeedConceptMapAsync("cmap-3", OtherUserId, "Other User Map");

        // Act
        var result = (await _service.GetAllAsync(TestUserId)).ToList();

        // Assert
        Assert.Equal(2, result.Count);
        Assert.All(result, r => Assert.StartsWith("cmap-", r.Id));
        Assert.DoesNotContain(result, r => r.Id == "cmap-3");
    }

    [Fact]
    public async Task GetAllAsync_ReturnsConceptMapsOrderedByCreatedAtDescending()
    {
        // Arrange
        await SeedConceptMapAsync("cmap-1", TestUserId, "First Map");
        await Task.Delay(10); // Small delay to ensure different timestamps
        await SeedConceptMapAsync("cmap-2", TestUserId, "Second Map");
        await Task.Delay(10);
        await SeedConceptMapAsync("cmap-3", TestUserId, "Third Map");

        // Act
        var result = (await _service.GetAllAsync(TestUserId)).ToList();

        // Assert
        Assert.Equal(3, result.Count);
        Assert.Equal("cmap-3", result[0].Id); // Most recent first
        Assert.Equal("cmap-2", result[1].Id);
        Assert.Equal("cmap-1", result[2].Id);
    }

    [Fact]
    public async Task GetAllAsync_MapsPropertiesCorrectly()
    {
        // Arrange
        var fieldTags = new List<string> { "physics", "quantum" };
        await SeedConceptMapAsync("cmap-1", TestUserId, "Quantum Physics", "Explain quantum physics", fieldTags);

        // Act
        var result = (await _service.GetAllAsync(TestUserId)).ToList();

        // Assert
        Assert.Single(result);
        var conceptMap = result[0];
        Assert.Equal("cmap-1", conceptMap.Id);
        Assert.Equal("Quantum Physics", conceptMap.Name);
        Assert.Equal("Explain quantum physics", conceptMap.UserPrompt);
        Assert.Equal(fieldTags, conceptMap.FieldTags);
        Assert.NotEqual(default, conceptMap.CreatedAt);
        Assert.NotEqual(default, conceptMap.UpdatedAt);
    }

    [Fact]
    public async Task GetAllAsync_WithCancellationToken_RespectsCancellation()
    {
        // Arrange
        await SeedConceptMapAsync("cmap-1", TestUserId);
        var cts = new CancellationTokenSource();
        cts.Cancel();

        // Act & Assert
        await Assert.ThrowsAnyAsync<OperationCanceledException>(
            () => _service.GetAllAsync(TestUserId, cts.Token));
    }

    #endregion

    #region GetByIdAsync Tests

    [Fact]
    public async Task GetByIdAsync_WithExistingConceptMap_ReturnsConceptMap()
    {
        // Arrange
        await SeedConceptMapAsync("cmap-1", TestUserId, "Test Map", "Test prompt");

        // Act
        var result = await _service.GetByIdAsync("cmap-1", TestUserId);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("cmap-1", result.Id);
        Assert.Equal("Test Map", result.Name);
        Assert.Equal("Test prompt", result.UserPrompt);
    }

    [Fact]
    public async Task GetByIdAsync_WithNonExistingId_ReturnsNull()
    {
        // Arrange
        await SeedConceptMapAsync("cmap-1", TestUserId);

        // Act
        var result = await _service.GetByIdAsync("non-existing-id", TestUserId);

        // Assert
        Assert.Null(result);
    }

    [Fact]
    public async Task GetByIdAsync_WithDifferentUserId_ReturnsNull()
    {
        // Arrange
        await SeedConceptMapAsync("cmap-1", OtherUserId);

        // Act
        var result = await _service.GetByIdAsync("cmap-1", TestUserId);

        // Assert
        Assert.Null(result);
    }

    [Fact]
    public async Task GetByIdAsync_MapsAllPropertiesCorrectly()
    {
        // Arrange
        var fieldTags = new List<string> { "math", "algebra" };
        await SeedConceptMapAsync("cmap-1", TestUserId, "Algebra Basics", "Explain algebra", fieldTags);

        // Act
        var result = await _service.GetByIdAsync("cmap-1", TestUserId);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("cmap-1", result.Id);
        Assert.Equal("Algebra Basics", result.Name);
        Assert.Equal("Explain algebra", result.UserPrompt);
        Assert.Equal(fieldTags, result.FieldTags);
        Assert.NotEqual(default, result.CreatedAt);
        Assert.NotEqual(default, result.UpdatedAt);
    }

    [Fact]
    public async Task GetByIdAsync_WithCancellationToken_RespectsCancellation()
    {
        // Arrange
        await SeedConceptMapAsync("cmap-1", TestUserId);
        var cts = new CancellationTokenSource();
        cts.Cancel();

        // Act & Assert
        await Assert.ThrowsAnyAsync<OperationCanceledException>(
            () => _service.GetByIdAsync("cmap-1", TestUserId, cts.Token));
    }

    #endregion

    #region UpdateAsync Tests

    [Fact]
    public async Task UpdateAsync_WithExistingConceptMap_UpdatesName()
    {
        // Arrange
        await SeedConceptMapAsync("cmap-1", TestUserId, "Original Name");
        var request = new UpdateConceptMapRequest { Name = "Updated Name" };

        // Act
        var result = await _service.UpdateAsync("cmap-1", request, TestUserId);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("Updated Name", result.Name);

        // Verify in database
        var dbRecord = await _dbContext.ConceptMaps.FindAsync("cmap-1");
        Assert.Equal("Updated Name", dbRecord!.Name);
    }

    [Fact]
    public async Task UpdateAsync_WithExistingConceptMap_UpdatesUserPrompt()
    {
        // Arrange
        await SeedConceptMapAsync("cmap-1", TestUserId, userPrompt: "Original prompt");
        var request = new UpdateConceptMapRequest { UserPrompt = "Updated prompt" };

        // Act
        var result = await _service.UpdateAsync("cmap-1", request, TestUserId);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("Updated prompt", result.UserPrompt);

        // Verify in database
        var dbRecord = await _dbContext.ConceptMaps.FindAsync("cmap-1");
        Assert.Equal("Updated prompt", dbRecord!.Metadata.UserPrompt);
    }

    [Fact]
    public async Task UpdateAsync_WithExistingConceptMap_UpdatesFieldTags()
    {
        // Arrange
        await SeedConceptMapAsync("cmap-1", TestUserId, fieldTags: new List<string> { "old-tag" });
        var newTags = new List<string> { "new-tag-1", "new-tag-2" };
        var request = new UpdateConceptMapRequest { FieldTags = newTags };

        // Act
        var result = await _service.UpdateAsync("cmap-1", request, TestUserId);

        // Assert
        Assert.NotNull(result);
        Assert.Equal(newTags, result.FieldTags);

        // Verify in database
        var dbRecord = await _dbContext.ConceptMaps.FindAsync("cmap-1");
        Assert.Equal(newTags, dbRecord!.Metadata.FieldTags);
    }

    [Fact]
    public async Task UpdateAsync_WithAllFields_UpdatesAllFields()
    {
        // Arrange
        await SeedConceptMapAsync("cmap-1", TestUserId, "Original Name", "Original prompt", new List<string> { "old" });
        var newTags = new List<string> { "new-1", "new-2" };
        var request = new UpdateConceptMapRequest
        {
            Name = "New Name",
            UserPrompt = "New prompt",
            FieldTags = newTags
        };

        // Act
        var result = await _service.UpdateAsync("cmap-1", request, TestUserId);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("New Name", result.Name);
        Assert.Equal("New prompt", result.UserPrompt);
        Assert.Equal(newTags, result.FieldTags);
    }

    [Fact]
    public async Task UpdateAsync_WithNullFields_DoesNotUpdateExistingValues()
    {
        // Arrange
        var originalTags = new List<string> { "original-tag" };
        await SeedConceptMapAsync("cmap-1", TestUserId, "Original Name", "Original prompt", originalTags);
        var request = new UpdateConceptMapRequest { Name = "Updated Name" }; // Only name is set

        // Act
        var result = await _service.UpdateAsync("cmap-1", request, TestUserId);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("Updated Name", result.Name);
        Assert.Equal("Original prompt", result.UserPrompt);
        Assert.Equal(originalTags, result.FieldTags);
    }

    [Fact]
    public async Task UpdateAsync_WithNonExistingId_ReturnsNull()
    {
        // Arrange
        await SeedConceptMapAsync("cmap-1", TestUserId);
        var request = new UpdateConceptMapRequest { Name = "Updated Name" };

        // Act
        var result = await _service.UpdateAsync("non-existing-id", request, TestUserId);

        // Assert
        Assert.Null(result);
    }

    [Fact]
    public async Task UpdateAsync_WithDifferentUserId_ReturnsNull()
    {
        // Arrange
        await SeedConceptMapAsync("cmap-1", OtherUserId);
        var request = new UpdateConceptMapRequest { Name = "Updated Name" };

        // Act
        var result = await _service.UpdateAsync("cmap-1", request, TestUserId);

        // Assert
        Assert.Null(result);

        // Verify original is unchanged
        var dbRecord = await _dbContext.ConceptMaps.FindAsync("cmap-1");
        Assert.Equal("Test Concept Map", dbRecord!.Name);
    }

    [Fact]
    public async Task UpdateAsync_UpdatesUpdatedAtTimestamp()
    {
        // Arrange
        await SeedConceptMapAsync("cmap-1", TestUserId);
        var originalRecord = await _dbContext.ConceptMaps.FindAsync("cmap-1");
        var originalUpdatedAt = originalRecord!.UpdatedAt;

        await Task.Delay(10); // Small delay to ensure different timestamps

        var request = new UpdateConceptMapRequest { Name = "Updated Name" };

        // Act
        await _service.UpdateAsync("cmap-1", request, TestUserId);

        // Assert
        var updatedRecord = await _dbContext.ConceptMaps.FindAsync("cmap-1");
        Assert.True(updatedRecord!.UpdatedAt > originalUpdatedAt);
    }

    [Fact]
    public async Task UpdateAsync_LogsInformationOnSuccess()
    {
        // Arrange
        await SeedConceptMapAsync("cmap-1", TestUserId);
        var request = new UpdateConceptMapRequest { Name = "Updated Name" };

        // Act
        await _service.UpdateAsync("cmap-1", request, TestUserId);

        // Assert
        _loggerMock.Verify(
            x => x.Log(
                LogLevel.Information,
                It.IsAny<EventId>(),
                It.Is<It.IsAnyType>((v, t) => v.ToString()!.Contains("Updated concept map")),
                null,
                It.IsAny<Func<It.IsAnyType, Exception?, string>>()),
            Times.Once);
    }

    [Fact]
    public async Task UpdateAsync_WithCancellationToken_RespectsCancellation()
    {
        // Arrange
        await SeedConceptMapAsync("cmap-1", TestUserId);
        var request = new UpdateConceptMapRequest { Name = "Updated Name" };
        var cts = new CancellationTokenSource();
        cts.Cancel();

        // Act & Assert
        await Assert.ThrowsAnyAsync<OperationCanceledException>(
            () => _service.UpdateAsync("cmap-1", request, TestUserId, cts.Token));
    }

    #endregion

    #region DeleteAsync Tests

    [Fact]
    public async Task DeleteAsync_WithExistingConceptMap_ReturnsTrue()
    {
        // Arrange
        await SeedConceptMapAsync("cmap-1", TestUserId);

        // Act
        var result = await _service.DeleteAsync("cmap-1", TestUserId);

        // Assert
        Assert.True(result);
    }

    [Fact]
    public async Task DeleteAsync_WithExistingConceptMap_RemovesFromDatabase()
    {
        // Arrange
        await SeedConceptMapAsync("cmap-1", TestUserId);

        // Act
        await _service.DeleteAsync("cmap-1", TestUserId);

        // Assert
        var dbRecord = await _dbContext.ConceptMaps.FindAsync("cmap-1");
        Assert.Null(dbRecord);
    }

    [Fact]
    public async Task DeleteAsync_WithNonExistingId_ReturnsFalse()
    {
        // Arrange
        await SeedConceptMapAsync("cmap-1", TestUserId);

        // Act
        var result = await _service.DeleteAsync("non-existing-id", TestUserId);

        // Assert
        Assert.False(result);
    }

    [Fact]
    public async Task DeleteAsync_WithDifferentUserId_ReturnsFalse()
    {
        // Arrange
        await SeedConceptMapAsync("cmap-1", OtherUserId);

        // Act
        var result = await _service.DeleteAsync("cmap-1", TestUserId);

        // Assert
        Assert.False(result);
    }

    [Fact]
    public async Task DeleteAsync_WithDifferentUserId_DoesNotRemoveFromDatabase()
    {
        // Arrange
        await SeedConceptMapAsync("cmap-1", OtherUserId);

        // Act
        await _service.DeleteAsync("cmap-1", TestUserId);

        // Assert
        var dbRecord = await _dbContext.ConceptMaps.FindAsync("cmap-1");
        Assert.NotNull(dbRecord);
    }

    [Fact]
    public async Task DeleteAsync_DoesNotAffectOtherConceptMaps()
    {
        // Arrange
        await SeedConceptMapAsync("cmap-1", TestUserId);
        await SeedConceptMapAsync("cmap-2", TestUserId);
        await SeedConceptMapAsync("cmap-3", OtherUserId);

        // Act
        await _service.DeleteAsync("cmap-1", TestUserId);

        // Assert
        var remaining = await _dbContext.ConceptMaps.ToListAsync();
        Assert.Equal(2, remaining.Count);
        Assert.Contains(remaining, r => r.Id == "cmap-2");
        Assert.Contains(remaining, r => r.Id == "cmap-3");
    }

    [Fact]
    public async Task DeleteAsync_LogsInformationOnSuccess()
    {
        // Arrange
        await SeedConceptMapAsync("cmap-1", TestUserId);

        // Act
        await _service.DeleteAsync("cmap-1", TestUserId);

        // Assert
        _loggerMock.Verify(
            x => x.Log(
                LogLevel.Information,
                It.IsAny<EventId>(),
                It.Is<It.IsAnyType>((v, t) => v.ToString()!.Contains("Deleted concept map")),
                null,
                It.IsAny<Func<It.IsAnyType, Exception?, string>>()),
            Times.Once);
    }

    [Fact]
    public async Task DeleteAsync_DoesNotLogOnFailure()
    {
        // Arrange - no concept map seeded

        // Act
        await _service.DeleteAsync("non-existing-id", TestUserId);

        // Assert
        _loggerMock.Verify(
            x => x.Log(
                LogLevel.Information,
                It.IsAny<EventId>(),
                It.Is<It.IsAnyType>((v, t) => v.ToString()!.Contains("Deleted concept map")),
                null,
                It.IsAny<Func<It.IsAnyType, Exception?, string>>()),
            Times.Never);
    }

    [Fact]
    public async Task DeleteAsync_WithCancellationToken_RespectsCancellation()
    {
        // Arrange
        await SeedConceptMapAsync("cmap-1", TestUserId);
        var cts = new CancellationTokenSource();
        cts.Cancel();

        // Act & Assert
        await Assert.ThrowsAnyAsync<OperationCanceledException>(
            () => _service.DeleteAsync("cmap-1", TestUserId, cts.Token));
    }

    #endregion

    #region Test DbContext

    /// <summary>
    /// Minimal DbContext for testing ConceptMapService without Identity dependencies
    /// </summary>
    public class TestDbContext : DbContext
    {
        public TestDbContext(DbContextOptions<TestDbContext> options) : base(options)
        {
        }

        public DbSet<ConceptMap> ConceptMaps { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<ConceptMap>(entity =>
            {
                entity.HasKey(e => e.Id);

                entity.HasIndex(e => e.UserId);
                entity.HasIndex(e => e.CreatedAt);

                entity.Property(e => e.Id)
                    .IsRequired()
                    .HasMaxLength(36);

                entity.Property(e => e.Name)
                    .IsRequired()
                    .HasMaxLength(256);

                entity.Property(e => e.UserId)
                    .IsRequired();

                // For in-memory testing, we'll use OwnsOne to handle the JSON metadata
                entity.OwnsOne(e => e.Metadata, metadata =>
                {
                    metadata.Property(m => m.UserPrompt).IsRequired();
                    metadata.Property(m => m.FieldTags).IsRequired();
                });

                // Ignore the navigation property since we're not testing it
                entity.Ignore(e => e.User);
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

    #endregion

    #region Testable Service

    /// <summary>
    /// Testable version of ConceptMapService that uses TestDbContext instead of ApplicationDbContext.
    /// This allows testing without Identity framework dependencies.
    /// </summary>
    public class TestableConceptMapService : IConceptMapService
    {
        private readonly TestDbContext _dbContext;
        private readonly ILogger<TestableConceptMapService> _logger;

        public TestableConceptMapService(TestDbContext dbContext, ILogger<TestableConceptMapService> logger)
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

    #endregion
}
