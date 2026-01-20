using learntree.application.DTOs.KnowledgeGraph;
using learntree.domain;
using learntree.infrastructure;
using learntree.infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Moq;

namespace learntree.tests.Unit.Services;

public class KnowledgeGraphServiceTests : IDisposable
{
    private readonly TestApplicationDbContext _dbContext;
    private readonly Mock<ILogger<KnowledgeGraphService>> _loggerMock;
    private readonly KnowledgeGraphService _service;

    private const string TestUserId = "test-user-id";
    private const string OtherUserId = "other-user-id";

    public KnowledgeGraphServiceTests()
    {
        _dbContext = new TestApplicationDbContext(Guid.NewGuid().ToString());
        _loggerMock = new Mock<ILogger<KnowledgeGraphService>>();
        _service = new KnowledgeGraphService(_dbContext, _loggerMock.Object);
    }

    public void Dispose()
    {
        _dbContext.Dispose();
    }

    #region Helper Methods

    private KnowledgeGraph CreateKnowledgeGraph(
        string id,
        string userId,
        string name = "Test Knowledge Graph",
        string userPrompt = "Test prompt",
        List<string>? fieldTags = null)
    {
        return new KnowledgeGraph
        {
            Id = id,
            UserId = userId,
            Name = name,
            Metadata = new KnowledgeGraphMetadata
            {
                UserPrompt = userPrompt,
                FieldTags = fieldTags ?? new List<string> { "tag1", "tag2" }
            }
        };
    }

    private async Task<KnowledgeGraph> SeedKnowledgeGraphAsync(
        string id,
        string userId,
        string name = "Test Knowledge Graph",
        string userPrompt = "Test prompt",
        List<string>? fieldTags = null)
    {
        var knowledgeGraph = CreateKnowledgeGraph(id, userId, name, userPrompt, fieldTags);
        _dbContext.KnowledgeGraphs.Add(knowledgeGraph);
        await _dbContext.SaveChangesAsync();
        return knowledgeGraph;
    }

    #endregion

    #region GetAllAsync Tests

    [Fact]
    public async Task GetAllAsync_WithNoKnowledgeGraphs_ReturnsEmptyList()
    {
        // Act
        var result = await _service.GetAllAsync(TestUserId);

        // Assert
        Assert.Empty(result);
    }

    [Fact]
    public async Task GetAllAsync_WithKnowledgeGraphs_ReturnsOnlyUserKnowledgeGraphs()
    {
        // Arrange
        await SeedKnowledgeGraphAsync("kg-1", TestUserId, "Graph 1");
        await SeedKnowledgeGraphAsync("kg-2", TestUserId, "Graph 2");
        await SeedKnowledgeGraphAsync("kg-3", OtherUserId, "Other User Graph");

        // Act
        var result = (await _service.GetAllAsync(TestUserId)).ToList();

        // Assert
        Assert.Equal(2, result.Count);
        Assert.All(result, r => Assert.StartsWith("kg-", r.Id));
        Assert.DoesNotContain(result, r => r.Id == "kg-3");
    }

    [Fact]
    public async Task GetAllAsync_ReturnsKnowledgeGraphsOrderedByCreatedAtDescending()
    {
        // Arrange
        await SeedKnowledgeGraphAsync("kg-1", TestUserId, "First Graph");
        await Task.Delay(10); // Small delay to ensure different timestamps
        await SeedKnowledgeGraphAsync("kg-2", TestUserId, "Second Graph");
        await Task.Delay(10);
        await SeedKnowledgeGraphAsync("kg-3", TestUserId, "Third Graph");

        // Act
        var result = (await _service.GetAllAsync(TestUserId)).ToList();

        // Assert
        Assert.Equal(3, result.Count);
        Assert.Equal("kg-3", result[0].Id); // Most recent first
        Assert.Equal("kg-2", result[1].Id);
        Assert.Equal("kg-1", result[2].Id);
    }

    [Fact]
    public async Task GetAllAsync_MapsPropertiesCorrectly()
    {
        // Arrange
        var fieldTags = new List<string> { "physics", "quantum" };
        await SeedKnowledgeGraphAsync("kg-1", TestUserId, "Quantum Physics", "Explain quantum physics", fieldTags);

        // Act
        var result = (await _service.GetAllAsync(TestUserId)).ToList();

        // Assert
        Assert.Single(result);
        var knowledgeGraph = result[0];
        Assert.Equal("kg-1", knowledgeGraph.Id);
        Assert.Equal("Quantum Physics", knowledgeGraph.Name);
        Assert.Equal("Explain quantum physics", knowledgeGraph.UserPrompt);
        Assert.Equal(fieldTags, knowledgeGraph.FieldTags);
        Assert.NotEqual(default, knowledgeGraph.CreatedAt);
        Assert.NotEqual(default, knowledgeGraph.UpdatedAt);
    }

    [Fact]
    public async Task GetAllAsync_WithCancellationToken_RespectsCancellation()
    {
        // Arrange
        await SeedKnowledgeGraphAsync("kg-1", TestUserId);
        var cts = new CancellationTokenSource();
        cts.Cancel();

        // Act & Assert
        await Assert.ThrowsAnyAsync<OperationCanceledException>(
            () => _service.GetAllAsync(TestUserId, cts.Token));
    }

    #endregion

    #region GetByIdAsync Tests

    [Fact]
    public async Task GetByIdAsync_WithExistingKnowledgeGraph_ReturnsKnowledgeGraph()
    {
        // Arrange
        await SeedKnowledgeGraphAsync("kg-1", TestUserId, "Test Graph", "Test prompt");

        // Act
        var result = await _service.GetByIdAsync("kg-1", TestUserId);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("kg-1", result.Id);
        Assert.Equal("Test Graph", result.Name);
        Assert.Equal("Test prompt", result.UserPrompt);
    }

    [Fact]
    public async Task GetByIdAsync_WithNonExistingId_ReturnsNull()
    {
        // Arrange
        await SeedKnowledgeGraphAsync("kg-1", TestUserId);

        // Act
        var result = await _service.GetByIdAsync("non-existing-id", TestUserId);

        // Assert
        Assert.Null(result);
    }

    [Fact]
    public async Task GetByIdAsync_WithDifferentUserId_ReturnsNull()
    {
        // Arrange
        await SeedKnowledgeGraphAsync("kg-1", OtherUserId);

        // Act
        var result = await _service.GetByIdAsync("kg-1", TestUserId);

        // Assert
        Assert.Null(result);
    }

    [Fact]
    public async Task GetByIdAsync_MapsAllPropertiesCorrectly()
    {
        // Arrange
        var fieldTags = new List<string> { "math", "algebra" };
        await SeedKnowledgeGraphAsync("kg-1", TestUserId, "Algebra Basics", "Explain algebra", fieldTags);

        // Act
        var result = await _service.GetByIdAsync("kg-1", TestUserId);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("kg-1", result.Id);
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
        await SeedKnowledgeGraphAsync("kg-1", TestUserId);
        var cts = new CancellationTokenSource();
        cts.Cancel();

        // Act & Assert
        await Assert.ThrowsAnyAsync<OperationCanceledException>(
            () => _service.GetByIdAsync("kg-1", TestUserId, cts.Token));
    }

    #endregion

    #region UpdateAsync Tests

    [Fact]
    public async Task UpdateAsync_WithExistingKnowledgeGraph_UpdatesName()
    {
        // Arrange
        await SeedKnowledgeGraphAsync("kg-1", TestUserId, "Original Name");
        var request = new UpdateKnowledgeGraphRequest { Name = "Updated Name" };

        // Act
        var result = await _service.UpdateAsync("kg-1", request, TestUserId);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("Updated Name", result.Name);

        // Verify in database
        var dbRecord = await _dbContext.KnowledgeGraphs.FindAsync("kg-1");
        Assert.Equal("Updated Name", dbRecord!.Name);
    }

    [Fact]
    public async Task UpdateAsync_WithExistingKnowledgeGraph_UpdatesUserPrompt()
    {
        // Arrange
        await SeedKnowledgeGraphAsync("kg-1", TestUserId, userPrompt: "Original prompt");
        var request = new UpdateKnowledgeGraphRequest { UserPrompt = "Updated prompt" };

        // Act
        var result = await _service.UpdateAsync("kg-1", request, TestUserId);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("Updated prompt", result.UserPrompt);

        // Verify in database
        var dbRecord = await _dbContext.KnowledgeGraphs.FindAsync("kg-1");
        Assert.Equal("Updated prompt", dbRecord!.Metadata.UserPrompt);
    }

    [Fact]
    public async Task UpdateAsync_WithExistingKnowledgeGraph_UpdatesFieldTags()
    {
        // Arrange
        await SeedKnowledgeGraphAsync("kg-1", TestUserId, fieldTags: new List<string> { "old-tag" });
        var newTags = new List<string> { "new-tag-1", "new-tag-2" };
        var request = new UpdateKnowledgeGraphRequest { FieldTags = newTags };

        // Act
        var result = await _service.UpdateAsync("kg-1", request, TestUserId);

        // Assert
        Assert.NotNull(result);
        Assert.Equal(newTags, result.FieldTags);

        // Verify in database
        var dbRecord = await _dbContext.KnowledgeGraphs.FindAsync("kg-1");
        Assert.Equal(newTags, dbRecord!.Metadata.FieldTags);
    }

    [Fact]
    public async Task UpdateAsync_WithAllFields_UpdatesAllFields()
    {
        // Arrange
        await SeedKnowledgeGraphAsync("kg-1", TestUserId, "Original Name", "Original prompt", new List<string> { "old" });
        var newTags = new List<string> { "new-1", "new-2" };
        var request = new UpdateKnowledgeGraphRequest
        {
            Name = "New Name",
            UserPrompt = "New prompt",
            FieldTags = newTags
        };

        // Act
        var result = await _service.UpdateAsync("kg-1", request, TestUserId);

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
        await SeedKnowledgeGraphAsync("kg-1", TestUserId, "Original Name", "Original prompt", originalTags);
        var request = new UpdateKnowledgeGraphRequest { Name = "Updated Name" }; // Only name is set

        // Act
        var result = await _service.UpdateAsync("kg-1", request, TestUserId);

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
        await SeedKnowledgeGraphAsync("kg-1", TestUserId);
        var request = new UpdateKnowledgeGraphRequest { Name = "Updated Name" };

        // Act
        var result = await _service.UpdateAsync("non-existing-id", request, TestUserId);

        // Assert
        Assert.Null(result);
    }

    [Fact]
    public async Task UpdateAsync_WithDifferentUserId_ReturnsNull()
    {
        // Arrange
        await SeedKnowledgeGraphAsync("kg-1", OtherUserId);
        var request = new UpdateKnowledgeGraphRequest { Name = "Updated Name" };

        // Act
        var result = await _service.UpdateAsync("kg-1", request, TestUserId);

        // Assert
        Assert.Null(result);

        // Verify original is unchanged
        var dbRecord = await _dbContext.KnowledgeGraphs.FindAsync("kg-1");
        Assert.Equal("Test Knowledge Graph", dbRecord!.Name);
    }

    [Fact]
    public async Task UpdateAsync_UpdatesUpdatedAtTimestamp()
    {
        // Arrange
        await SeedKnowledgeGraphAsync("kg-1", TestUserId);
        var originalRecord = await _dbContext.KnowledgeGraphs.FindAsync("kg-1");
        var originalUpdatedAt = originalRecord!.UpdatedAt;

        await Task.Delay(10); // Small delay to ensure different timestamps

        var request = new UpdateKnowledgeGraphRequest { Name = "Updated Name" };

        // Act
        await _service.UpdateAsync("kg-1", request, TestUserId);

        // Assert
        var updatedRecord = await _dbContext.KnowledgeGraphs.FindAsync("kg-1");
        Assert.True(updatedRecord!.UpdatedAt > originalUpdatedAt);
    }

    [Fact]
    public async Task UpdateAsync_LogsInformationOnSuccess()
    {
        // Arrange
        await SeedKnowledgeGraphAsync("kg-1", TestUserId);
        var request = new UpdateKnowledgeGraphRequest { Name = "Updated Name" };

        // Act
        await _service.UpdateAsync("kg-1", request, TestUserId);

        // Assert
        _loggerMock.Verify(
            x => x.Log(
                LogLevel.Information,
                It.IsAny<EventId>(),
                It.Is<It.IsAnyType>((v, t) => v.ToString()!.Contains("Updated knowledge graph")),
                null,
                It.IsAny<Func<It.IsAnyType, Exception?, string>>()),
            Times.Once);
    }

    [Fact]
    public async Task UpdateAsync_WithCancellationToken_RespectsCancellation()
    {
        // Arrange
        await SeedKnowledgeGraphAsync("kg-1", TestUserId);
        var request = new UpdateKnowledgeGraphRequest { Name = "Updated Name" };
        var cts = new CancellationTokenSource();
        cts.Cancel();

        // Act & Assert
        await Assert.ThrowsAnyAsync<OperationCanceledException>(
            () => _service.UpdateAsync("kg-1", request, TestUserId, cts.Token));
    }

    #endregion

    #region DeleteAsync Tests

    [Fact]
    public async Task DeleteAsync_WithExistingKnowledgeGraph_ReturnsTrue()
    {
        // Arrange
        await SeedKnowledgeGraphAsync("kg-1", TestUserId);

        // Act
        var result = await _service.DeleteAsync("kg-1", TestUserId);

        // Assert
        Assert.True(result);
    }

    [Fact]
    public async Task DeleteAsync_WithExistingKnowledgeGraph_RemovesFromDatabase()
    {
        // Arrange
        await SeedKnowledgeGraphAsync("kg-1", TestUserId);

        // Act
        await _service.DeleteAsync("kg-1", TestUserId);

        // Assert
        var dbRecord = await _dbContext.KnowledgeGraphs.FindAsync("kg-1");
        Assert.Null(dbRecord);
    }

    [Fact]
    public async Task DeleteAsync_WithNonExistingId_ReturnsFalse()
    {
        // Arrange
        await SeedKnowledgeGraphAsync("kg-1", TestUserId);

        // Act
        var result = await _service.DeleteAsync("non-existing-id", TestUserId);

        // Assert
        Assert.False(result);
    }

    [Fact]
    public async Task DeleteAsync_WithDifferentUserId_ReturnsFalse()
    {
        // Arrange
        await SeedKnowledgeGraphAsync("kg-1", OtherUserId);

        // Act
        var result = await _service.DeleteAsync("kg-1", TestUserId);

        // Assert
        Assert.False(result);
    }

    [Fact]
    public async Task DeleteAsync_WithDifferentUserId_DoesNotRemoveFromDatabase()
    {
        // Arrange
        await SeedKnowledgeGraphAsync("kg-1", OtherUserId);

        // Act
        await _service.DeleteAsync("kg-1", TestUserId);

        // Assert
        var dbRecord = await _dbContext.KnowledgeGraphs.FindAsync("kg-1");
        Assert.NotNull(dbRecord);
    }

    [Fact]
    public async Task DeleteAsync_DoesNotAffectOtherKnowledgeGraphs()
    {
        // Arrange
        await SeedKnowledgeGraphAsync("kg-1", TestUserId);
        await SeedKnowledgeGraphAsync("kg-2", TestUserId);
        await SeedKnowledgeGraphAsync("kg-3", OtherUserId);

        // Act
        await _service.DeleteAsync("kg-1", TestUserId);

        // Assert
        var remaining = await _dbContext.KnowledgeGraphs.ToListAsync();
        Assert.Equal(2, remaining.Count);
        Assert.Contains(remaining, r => r.Id == "kg-2");
        Assert.Contains(remaining, r => r.Id == "kg-3");
    }

    [Fact]
    public async Task DeleteAsync_LogsInformationOnSuccess()
    {
        // Arrange
        await SeedKnowledgeGraphAsync("kg-1", TestUserId);

        // Act
        await _service.DeleteAsync("kg-1", TestUserId);

        // Assert
        _loggerMock.Verify(
            x => x.Log(
                LogLevel.Information,
                It.IsAny<EventId>(),
                It.Is<It.IsAnyType>((v, t) => v.ToString()!.Contains("Deleted knowledge graph")),
                null,
                It.IsAny<Func<It.IsAnyType, Exception?, string>>()),
            Times.Once);
    }

    [Fact]
    public async Task DeleteAsync_DoesNotLogOnFailure()
    {
        // Arrange - no knowledge graph seeded

        // Act
        await _service.DeleteAsync("non-existing-id", TestUserId);

        // Assert
        _loggerMock.Verify(
            x => x.Log(
                LogLevel.Information,
                It.IsAny<EventId>(),
                It.Is<It.IsAnyType>((v, t) => v.ToString()!.Contains("Deleted knowledge graph")),
                null,
                It.IsAny<Func<It.IsAnyType, Exception?, string>>()),
            Times.Never);
    }

    [Fact]
    public async Task DeleteAsync_WithCancellationToken_RespectsCancellation()
    {
        // Arrange
        await SeedKnowledgeGraphAsync("kg-1", TestUserId);
        var cts = new CancellationTokenSource();
        cts.Cancel();

        // Act & Assert
        await Assert.ThrowsAnyAsync<OperationCanceledException>(
            () => _service.DeleteAsync("kg-1", TestUserId, cts.Token));
    }

    #endregion

    #region Test DbContext

    /// <summary>
    /// Test-specific DbContext that inherits from ApplicationDbContext but configures
    /// JSON properties to work with the in-memory database provider.
    /// This allows us to test the real KnowledgeGraphService implementation.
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

            // Override KnowledgeGraph configuration for in-memory testing
            // Use JSON value converter instead of jsonb column type
            modelBuilder.Entity<KnowledgeGraph>(entity =>
            {
                entity.Property(e => e.Metadata).HasConversion(
                    v => System.Text.Json.JsonSerializer.Serialize(v, (System.Text.Json.JsonSerializerOptions?)null),
                    v => System.Text.Json.JsonSerializer.Deserialize<KnowledgeGraphMetadata>(v, (System.Text.Json.JsonSerializerOptions?)null)!
                );

                // Ignore navigation to User since we don't seed users in tests
                entity.Ignore(e => e.User);
            });

            // Configure KnowledgeGraphSubGraph for in-memory testing
            modelBuilder.Entity<KnowledgeGraphSubGraph>(entity =>
            {
                entity.Ignore(e => e.KnowledgeGraph);
            });

            // Ignore entities that require User relationships
            modelBuilder.Entity<RefreshToken>().Ignore(e => e.User);
            modelBuilder.Entity<LLMAuditLog>().Ignore(e => e.User);
            modelBuilder.Entity<LLMAuditLog>().Ignore(e => e.ModelPricing);

            // Configure node and edge index entities for in-memory
            modelBuilder.Entity<KnowledgeGraphSubGraphNodeIndex>(entity =>
            {
                entity.Ignore(e => e.KnowledgeGraphSubGraph);
            });

            modelBuilder.Entity<KnowledgeGraphSubGraphEdgeIndex>(entity =>
            {
                entity.Ignore(e => e.KnowledgeGraphSubGraph);
            });
        }
    }

    #endregion
}
