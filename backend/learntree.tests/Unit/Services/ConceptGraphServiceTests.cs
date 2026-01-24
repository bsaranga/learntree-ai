using learntree.application.DTOs.ConceptGraph;
using learntree.domain;
using learntree.infrastructure;
using learntree.infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Moq;

namespace learntree.tests.Unit.Services;

public class ConceptGraphServiceTests : IDisposable
{
    private readonly TestApplicationDbContext _dbContext;
    private readonly Mock<ILogger<ConceptGraphService>> _loggerMock;
    private readonly ConceptGraphService _service;

    private const string TestUserId = "test-user-id";
    private const string OtherUserId = "other-user-id";

    public ConceptGraphServiceTests()
    {
        _dbContext = new TestApplicationDbContext(Guid.NewGuid().ToString());
        _loggerMock = new Mock<ILogger<ConceptGraphService>>();
        _service = new ConceptGraphService(_dbContext, _loggerMock.Object);
    }

    public void Dispose()
    {
        _dbContext.Dispose();
    }

    #region Helper Methods

    private ConceptGraph CreateConceptGraph(
        string id,
        string userId,
        string name = "Test Concept Graph",
        string userPrompt = "Test prompt",
        List<string>? fieldTags = null)
    {
        return new ConceptGraph
        {
            Id = id,
            UserId = userId,
            Name = name,
            Metadata = new ConceptGraphMetadata
            {
                UserPrompt = userPrompt,
                FieldTags = fieldTags ?? new List<string> { "tag1", "tag2" }
            }
        };
    }

    private async Task<ConceptGraph> SeedConceptGraphAsync(
        string id,
        string userId,
        string name = "Test Concept Graph",
        string userPrompt = "Test prompt",
        List<string>? fieldTags = null)
    {
        var conceptGraph = CreateConceptGraph(id, userId, name, userPrompt, fieldTags);
        _dbContext.ConceptGraphs.Add(conceptGraph);
        await _dbContext.SaveChangesAsync();
        return conceptGraph;
    }

    #endregion

    #region GetAllAsync Tests

    [Fact]
    public async Task GetAllAsync_WithNoConceptGraphs_ReturnsEmptyList()
    {
        // Act
        var result = await _service.GetAllAsync(TestUserId);

        // Assert
        Assert.Empty(result);
    }

    [Fact]
    public async Task GetAllAsync_WithConceptGraphs_ReturnsOnlyUserConceptGraphs()
    {
        // Arrange
        await SeedConceptGraphAsync("cg-1", TestUserId, "Graph 1");
        await SeedConceptGraphAsync("cg-2", TestUserId, "Graph 2");
        await SeedConceptGraphAsync("cg-3", OtherUserId, "Other User Graph");

        // Act
        var result = (await _service.GetAllAsync(TestUserId)).ToList();

        // Assert
        Assert.Equal(2, result.Count);
        Assert.All(result, r => Assert.StartsWith("cg-", r.Id));
        Assert.DoesNotContain(result, r => r.Id == "cg-3");
    }

    [Fact]
    public async Task GetAllAsync_ReturnsConceptGraphsOrderedByCreatedAtDescending()
    {
        // Arrange
        await SeedConceptGraphAsync("cg-1", TestUserId, "First Graph");
        await Task.Delay(10); // Small delay to ensure different timestamps
        await SeedConceptGraphAsync("cg-2", TestUserId, "Second Graph");
        await Task.Delay(10);
        await SeedConceptGraphAsync("cg-3", TestUserId, "Third Graph");

        // Act
        var result = (await _service.GetAllAsync(TestUserId)).ToList();

        // Assert
        Assert.Equal(3, result.Count);
        Assert.Equal("cg-3", result[0].Id); // Most recent first
        Assert.Equal("cg-2", result[1].Id);
        Assert.Equal("cg-1", result[2].Id);
    }

    [Fact]
    public async Task GetAllAsync_MapsPropertiesCorrectly()
    {
        // Arrange
        var fieldTags = new List<string> { "physics", "quantum" };
        await SeedConceptGraphAsync("cg-1", TestUserId, "Quantum Physics", "Explain quantum physics", fieldTags);

        // Act
        var result = (await _service.GetAllAsync(TestUserId)).ToList();

        // Assert
        Assert.Single(result);
        var conceptGraph = result[0];
        Assert.Equal("cg-1", conceptGraph.Id);
        Assert.Equal("Quantum Physics", conceptGraph.Name);
        Assert.Equal("Explain quantum physics", conceptGraph.UserPrompt);
        Assert.Equal(fieldTags, conceptGraph.FieldTags);
        Assert.NotEqual(default, conceptGraph.CreatedAt);
        Assert.NotEqual(default, conceptGraph.UpdatedAt);
    }

    [Fact]
    public async Task GetAllAsync_WithCancellationToken_RespectsCancellation()
    {
        // Arrange
        await SeedConceptGraphAsync("cg-1", TestUserId);
        var cts = new CancellationTokenSource();
        cts.Cancel();

        // Act & Assert
        await Assert.ThrowsAnyAsync<OperationCanceledException>(
            () => _service.GetAllAsync(TestUserId, cts.Token));
    }

    #endregion

    #region GetByIdAsync Tests

    [Fact]
    public async Task GetByIdAsync_WithExistingConceptGraph_ReturnsConceptGraph()
    {
        // Arrange
        await SeedConceptGraphAsync("cg-1", TestUserId, "Test Graph", "Test prompt");

        // Act
        var result = await _service.GetByIdAsync("cg-1", TestUserId);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("cg-1", result.Id);
        Assert.Equal("Test Graph", result.Name);
        Assert.Equal("Test prompt", result.UserPrompt);
    }

    [Fact]
    public async Task GetByIdAsync_WithNonExistingId_ReturnsNull()
    {
        // Arrange
        await SeedConceptGraphAsync("cg-1", TestUserId);

        // Act
        var result = await _service.GetByIdAsync("non-existing-id", TestUserId);

        // Assert
        Assert.Null(result);
    }

    [Fact]
    public async Task GetByIdAsync_WithDifferentUserId_ReturnsNull()
    {
        // Arrange
        await SeedConceptGraphAsync("cg-1", OtherUserId);

        // Act
        var result = await _service.GetByIdAsync("cg-1", TestUserId);

        // Assert
        Assert.Null(result);
    }

    [Fact]
    public async Task GetByIdAsync_MapsAllPropertiesCorrectly()
    {
        // Arrange
        var fieldTags = new List<string> { "math", "algebra" };
        await SeedConceptGraphAsync("cg-1", TestUserId, "Algebra Basics", "Explain algebra", fieldTags);

        // Act
        var result = await _service.GetByIdAsync("cg-1", TestUserId);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("cg-1", result.Id);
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
        await SeedConceptGraphAsync("cg-1", TestUserId);
        var cts = new CancellationTokenSource();
        cts.Cancel();

        // Act & Assert
        await Assert.ThrowsAnyAsync<OperationCanceledException>(
            () => _service.GetByIdAsync("cg-1", TestUserId, cts.Token));
    }

    #endregion

    #region UpdateAsync Tests

    [Fact]
    public async Task UpdateAsync_WithExistingConceptGraph_UpdatesName()
    {
        // Arrange
        await SeedConceptGraphAsync("cg-1", TestUserId, "Original Name");
        var request = new UpdateConceptGraphRequest { Name = "Updated Name" };

        // Act
        var result = await _service.UpdateAsync("cg-1", request, TestUserId);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("Updated Name", result.Name);

        // Verify in database
        var dbRecord = await _dbContext.ConceptGraphs.FindAsync("cg-1");
        Assert.Equal("Updated Name", dbRecord!.Name);
    }

    [Fact]
    public async Task UpdateAsync_WithExistingConceptGraph_UpdatesUserPrompt()
    {
        // Arrange
        await SeedConceptGraphAsync("cg-1", TestUserId, userPrompt: "Original prompt");
        var request = new UpdateConceptGraphRequest { UserPrompt = "Updated prompt" };

        // Act
        var result = await _service.UpdateAsync("cg-1", request, TestUserId);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("Updated prompt", result.UserPrompt);

        // Verify in database
        var dbRecord = await _dbContext.ConceptGraphs.FindAsync("cg-1");
        Assert.Equal("Updated prompt", dbRecord!.Metadata.UserPrompt);
    }

    [Fact]
    public async Task UpdateAsync_WithExistingConceptGraph_UpdatesFieldTags()
    {
        // Arrange
        await SeedConceptGraphAsync("cg-1", TestUserId, fieldTags: new List<string> { "old-tag" });
        var newTags = new List<string> { "new-tag-1", "new-tag-2" };
        var request = new UpdateConceptGraphRequest { FieldTags = newTags };

        // Act
        var result = await _service.UpdateAsync("cg-1", request, TestUserId);

        // Assert
        Assert.NotNull(result);
        Assert.Equal(newTags, result.FieldTags);

        // Verify in database
        var dbRecord = await _dbContext.ConceptGraphs.FindAsync("cg-1");
        Assert.Equal(newTags, dbRecord!.Metadata.FieldTags);
    }

    [Fact]
    public async Task UpdateAsync_WithAllFields_UpdatesAllFields()
    {
        // Arrange
        await SeedConceptGraphAsync("cg-1", TestUserId, "Original Name", "Original prompt", new List<string> { "old" });
        var newTags = new List<string> { "new-1", "new-2" };
        var request = new UpdateConceptGraphRequest
        {
            Name = "New Name",
            UserPrompt = "New prompt",
            FieldTags = newTags
        };

        // Act
        var result = await _service.UpdateAsync("cg-1", request, TestUserId);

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
        await SeedConceptGraphAsync("cg-1", TestUserId, "Original Name", "Original prompt", originalTags);
        var request = new UpdateConceptGraphRequest { Name = "Updated Name" }; // Only name is set

        // Act
        var result = await _service.UpdateAsync("cg-1", request, TestUserId);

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
        await SeedConceptGraphAsync("cg-1", TestUserId);
        var request = new UpdateConceptGraphRequest { Name = "Updated Name" };

        // Act
        var result = await _service.UpdateAsync("non-existing-id", request, TestUserId);

        // Assert
        Assert.Null(result);
    }

    [Fact]
    public async Task UpdateAsync_WithDifferentUserId_ReturnsNull()
    {
        // Arrange
        await SeedConceptGraphAsync("cg-1", OtherUserId);
        var request = new UpdateConceptGraphRequest { Name = "Updated Name" };

        // Act
        var result = await _service.UpdateAsync("cg-1", request, TestUserId);

        // Assert
        Assert.Null(result);

        // Verify original is unchanged
        var dbRecord = await _dbContext.ConceptGraphs.FindAsync("cg-1");
        Assert.Equal("Test Concept Graph", dbRecord!.Name);
    }

    [Fact]
    public async Task UpdateAsync_UpdatesUpdatedAtTimestamp()
    {
        // Arrange
        await SeedConceptGraphAsync("cg-1", TestUserId);
        var originalRecord = await _dbContext.ConceptGraphs.FindAsync("cg-1");
        var originalUpdatedAt = originalRecord!.UpdatedAt;

        await Task.Delay(10); // Small delay to ensure different timestamps

        var request = new UpdateConceptGraphRequest { Name = "Updated Name" };

        // Act
        await _service.UpdateAsync("cg-1", request, TestUserId);

        // Assert
        var updatedRecord = await _dbContext.ConceptGraphs.FindAsync("cg-1");
        Assert.True(updatedRecord!.UpdatedAt > originalUpdatedAt);
    }

    [Fact]
    public async Task UpdateAsync_LogsInformationOnSuccess()
    {
        // Arrange
        await SeedConceptGraphAsync("cg-1", TestUserId);
        var request = new UpdateConceptGraphRequest { Name = "Updated Name" };

        // Act
        await _service.UpdateAsync("cg-1", request, TestUserId);

        // Assert
        _loggerMock.Verify(
            x => x.Log(
                LogLevel.Information,
                It.IsAny<EventId>(),
                It.Is<It.IsAnyType>((v, t) => v.ToString()!.Contains("Updated concept graph")),
                null,
                It.IsAny<Func<It.IsAnyType, Exception?, string>>()),
            Times.Once);
    }

    [Fact]
    public async Task UpdateAsync_WithCancellationToken_RespectsCancellation()
    {
        // Arrange
        await SeedConceptGraphAsync("cg-1", TestUserId);
        var request = new UpdateConceptGraphRequest { Name = "Updated Name" };
        var cts = new CancellationTokenSource();
        cts.Cancel();

        // Act & Assert
        await Assert.ThrowsAnyAsync<OperationCanceledException>(
            () => _service.UpdateAsync("cg-1", request, TestUserId, cts.Token));
    }

    #endregion

    #region DeleteAsync Tests

    [Fact]
    public async Task DeleteAsync_WithExistingConceptGraph_ReturnsTrue()
    {
        // Arrange
        await SeedConceptGraphAsync("cg-1", TestUserId);

        // Act
        var result = await _service.DeleteAsync("cg-1", TestUserId);

        // Assert
        Assert.True(result);
    }

    [Fact]
    public async Task DeleteAsync_WithExistingConceptGraph_RemovesFromDatabase()
    {
        // Arrange
        await SeedConceptGraphAsync("cg-1", TestUserId);

        // Act
        await _service.DeleteAsync("cg-1", TestUserId);

        // Assert
        var dbRecord = await _dbContext.ConceptGraphs.FindAsync("cg-1");
        Assert.Null(dbRecord);
    }

    [Fact]
    public async Task DeleteAsync_WithNonExistingId_ReturnsFalse()
    {
        // Arrange
        await SeedConceptGraphAsync("cg-1", TestUserId);

        // Act
        var result = await _service.DeleteAsync("non-existing-id", TestUserId);

        // Assert
        Assert.False(result);
    }

    [Fact]
    public async Task DeleteAsync_WithDifferentUserId_ReturnsFalse()
    {
        // Arrange
        await SeedConceptGraphAsync("cg-1", OtherUserId);

        // Act
        var result = await _service.DeleteAsync("cg-1", TestUserId);

        // Assert
        Assert.False(result);
    }

    [Fact]
    public async Task DeleteAsync_WithDifferentUserId_DoesNotRemoveFromDatabase()
    {
        // Arrange
        await SeedConceptGraphAsync("cg-1", OtherUserId);

        // Act
        await _service.DeleteAsync("cg-1", TestUserId);

        // Assert
        var dbRecord = await _dbContext.ConceptGraphs.FindAsync("cg-1");
        Assert.NotNull(dbRecord);
    }

    [Fact]
    public async Task DeleteAsync_DoesNotAffectOtherConceptGraphs()
    {
        // Arrange
        await SeedConceptGraphAsync("cg-1", TestUserId);
        await SeedConceptGraphAsync("cg-2", TestUserId);
        await SeedConceptGraphAsync("cg-3", OtherUserId);

        // Act
        await _service.DeleteAsync("cg-1", TestUserId);

        // Assert
        var remaining = await _dbContext.ConceptGraphs.ToListAsync();
        Assert.Equal(2, remaining.Count);
        Assert.Contains(remaining, r => r.Id == "cg-2");
        Assert.Contains(remaining, r => r.Id == "cg-3");
    }

    [Fact]
    public async Task DeleteAsync_LogsInformationOnSuccess()
    {
        // Arrange
        await SeedConceptGraphAsync("cg-1", TestUserId);

        // Act
        await _service.DeleteAsync("cg-1", TestUserId);

        // Assert
        _loggerMock.Verify(
            x => x.Log(
                LogLevel.Information,
                It.IsAny<EventId>(),
                It.Is<It.IsAnyType>((v, t) => v.ToString()!.Contains("Deleted concept graph")),
                null,
                It.IsAny<Func<It.IsAnyType, Exception?, string>>()),
            Times.Once);
    }

    [Fact]
    public async Task DeleteAsync_DoesNotLogOnFailure()
    {
        // Arrange - no concept graph seeded

        // Act
        await _service.DeleteAsync("non-existing-id", TestUserId);

        // Assert
        _loggerMock.Verify(
            x => x.Log(
                LogLevel.Information,
                It.IsAny<EventId>(),
                It.Is<It.IsAnyType>((v, t) => v.ToString()!.Contains("Deleted concept graph")),
                null,
                It.IsAny<Func<It.IsAnyType, Exception?, string>>()),
            Times.Never);
    }

    [Fact]
    public async Task DeleteAsync_WithCancellationToken_RespectsCancellation()
    {
        // Arrange
        await SeedConceptGraphAsync("cg-1", TestUserId);
        var cts = new CancellationTokenSource();
        cts.Cancel();

        // Act & Assert
        await Assert.ThrowsAnyAsync<OperationCanceledException>(
            () => _service.DeleteAsync("cg-1", TestUserId, cts.Token));
    }

    #endregion

    #region Test DbContext

    /// <summary>
    /// Test-specific DbContext that inherits from ApplicationDbContext but configures
    /// JSON properties to work with the in-memory database provider.
    /// This allows us to test the real ConceptGraphService implementation.
    /// </summary>
    public class TestApplicationDbContext : ApplicationDbContext
    {
        public TestApplicationDbContext(string databaseName)
            : base(CreateOptions(databaseName))
        {
        }

        private static DbContextOptions<ApplicationDbContext> CreateOptions(string databaseName)
        {
            return new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(databaseName: databaseName)
                .Options;
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Override ConceptGraph configuration for in-memory testing
            // Use JSON value converter instead of jsonb column type
            modelBuilder.Entity<ConceptGraph>(entity =>
            {
                entity.Property(e => e.Metadata).HasConversion(
                    v => System.Text.Json.JsonSerializer.Serialize(v, (System.Text.Json.JsonSerializerOptions?)null),
                    v => System.Text.Json.JsonSerializer.Deserialize<ConceptGraphMetadata>(v, (System.Text.Json.JsonSerializerOptions?)null)!
                );

                // Ignore navigation to User since we don't seed users in tests
                entity.Ignore(e => e.User);
            });

            // Ignore entities that require User relationships
            modelBuilder.Entity<RefreshToken>().Ignore(e => e.User);
            modelBuilder.Entity<LLMAuditLog>().Ignore(e => e.User);
            modelBuilder.Entity<LLMAuditLog>().Ignore(e => e.ModelPricing);

            // Note: SubGraph entities removed - graph data now stored in Apache AGE
        }
    }

    #endregion
}
