using learntree.domain;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace learntree.infrastructure;

public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
    {
    }

    public DbSet<RefreshToken> RefreshTokens { get; set; }

    public DbSet<LLMAuditLog> LLMAuditLogs { get; set; }

    public DbSet<ConceptGraph> ConceptGraphs { get; set; }

    public DbSet<ModelPricing> ModelPricings { get; set; }

    public DbSet<Conversation> Conversations { get; set; }

    public DbSet<ConversationMessage> ConversationMessages { get; set; }

    public DbSet<MessageEmbeddingChunk> MessageEmbeddingChunks { get; set; }

    // Note: SubGraph tables removed - graph data now stored in Apache AGE

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        // Configure RefreshToken entity
        builder.Entity<RefreshToken>(entity =>
        {
            entity.HasKey(e => e.Id);

            entity.HasIndex(e => e.TokenHash).IsUnique();
            entity.HasIndex(e => e.UserId);
            entity.HasIndex(e => e.ExpiresAt);

            entity.HasOne(e => e.User)
                .WithMany()
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.Property(e => e.TokenHash)
                .IsRequired()
                .HasMaxLength(256);

            entity.Property(e => e.UserId)
                .IsRequired();
        });

        // Configure LLMAuditLog entity
        builder.Entity<LLMAuditLog>(entity =>
        {
            entity.HasKey(e => e.Id);

            entity.HasIndex(e => e.UserId);
            entity.HasIndex(e => e.Endpoint);
            entity.HasIndex(e => e.CorrelationId);

            entity.HasOne(e => e.User)
                .WithMany()
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.Property(e => e.UserId)
                .IsRequired();

            entity.Property(e => e.Endpoint)
                .IsRequired()
                .HasMaxLength(512);

            entity.Property(e => e.HttpMethod)
                .IsRequired()
                .HasMaxLength(10);

            entity.Property(e => e.Model)
                .HasMaxLength(100);

            entity.HasOne(e => e.ModelPricing)
                .WithMany()
                .HasForeignKey(e => e.Model)
                .HasPrincipalKey(p => p.ModelName)
                .OnDelete(DeleteBehavior.SetNull);

            entity.Property(e => e.Cost)
                .HasColumnType("decimal(18,8)");

            entity.Property(e => e.IpAddress)
                .HasMaxLength(45);

            entity.Property(e => e.UserAgent)
                .HasMaxLength(512);

            entity.Property(e => e.CorrelationId)
                .HasMaxLength(64);

            entity.Ignore(e => e.TotalTokens);
        });

        // Configure ConceptGraph entity
        builder.Entity<ConceptGraph>(entity =>
        {
            entity.ToTable("ConceptGraphs");

            entity.HasKey(e => e.Id);

            entity.HasIndex(e => e.UserId);
            entity.HasIndex(e => e.CreatedAt);

            entity.HasOne(e => e.User)
                .WithMany()
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.Property(e => e.Id)
                .IsRequired()
                .HasMaxLength(36);

            entity.Property(e => e.Name)
                .IsRequired()
                .HasMaxLength(256);

            entity.Property(e => e.UserId)
                .IsRequired();

            entity.Property(e => e.Metadata)
                .HasColumnType("jsonb")
                .IsRequired();
        });

        // Configure ModelPricing entity
        builder.Entity<ModelPricing>(entity =>
        {
            entity.HasKey(e => e.ModelName);

            entity.Property(e => e.ModelName)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(e => e.ModelProvider)
                .IsRequired()
                .HasMaxLength(100);

            entity.HasIndex(e => e.ModelProvider);

            entity.Property(e => e.InputPricePerMillionTokens)
                .HasColumnType("decimal(18,6)")
                .IsRequired();

            entity.Property(e => e.OutputPricePerMillionTokens)
                .HasColumnType("decimal(18,6)")
                .IsRequired();

            entity.Property(e => e.InputBatchPricePerMillionTokens)
                .HasColumnType("decimal(18,6)");

            entity.Property(e => e.OutputBatchPricePerMillionTokens)
                .HasColumnType("decimal(18,6)");

            entity.Property(e => e.Enabled)
                .IsRequired()
                .HasDefaultValue(true);

            entity.HasIndex(e => e.Enabled);
        });

        // Configure Conversation entity
        builder.Entity<Conversation>(entity =>
        {
            entity.ToTable("Conversations");

            entity.HasKey(e => e.Id);

            entity.HasIndex(e => e.ConceptGraphId);
            entity.HasIndex(e => e.CgNodeId)
                .HasFilter("\"CgNodeId\" IS NOT NULL");
            entity.HasIndex(e => e.Type);
            entity.HasIndex(e => new { e.ConceptGraphId, e.CgNodeId })
                .IsUnique()
                .HasFilter("\"CgNodeId\" IS NOT NULL");
            // Unique constraint for root conversation (one per CG)
            entity.HasIndex(e => e.ConceptGraphId)
                .IsUnique()
                .HasFilter("\"CgNodeId\" IS NULL")
                .HasDatabaseName("IX_Conversations_ConceptGraphId_Root_Unique");

            entity.HasOne(e => e.ConceptGraph)
                .WithMany()
                .HasForeignKey(e => e.ConceptGraphId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.Property(e => e.Id)
                .IsRequired()
                .HasMaxLength(36);

            entity.Property(e => e.ConceptGraphId)
                .IsRequired()
                .HasMaxLength(36);

            entity.Property(e => e.CgNodeId)
                .HasMaxLength(36);

            entity.Property(e => e.Type)
                .IsRequired()
                .HasMaxLength(20)
                .HasDefaultValue("root");

            entity.Property(e => e.Title)
                .HasMaxLength(255);

            entity.Property(e => e.MessageCount)
                .HasDefaultValue(0);
        });

        // Configure ConversationMessage entity
        builder.Entity<ConversationMessage>(entity =>
        {
            entity.ToTable("ConversationMessages");

            entity.HasKey(e => e.Id);

            entity.HasIndex(e => e.ConversationId);
            entity.HasIndex(e => new { e.ConversationId, e.SequenceNumber })
                .IsUnique();
            entity.HasIndex(e => e.Role);

            entity.HasOne(e => e.Conversation)
                .WithMany(c => c.Messages)
                .HasForeignKey(e => e.ConversationId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.Property(e => e.Id)
                .IsRequired()
                .HasMaxLength(36);

            entity.Property(e => e.ConversationId)
                .IsRequired()
                .HasMaxLength(36);

            entity.Property(e => e.Role)
                .IsRequired()
                .HasMaxLength(20);

            entity.Property(e => e.Content)
                .IsRequired();

            entity.Property(e => e.TokenCount)
                .HasDefaultValue(0);

            entity.Property(e => e.CitedNodeIds)
                .HasColumnType("jsonb");

            entity.Property(e => e.Confidence)
                .HasMaxLength(20);

            entity.Property(e => e.Feedback)
                .HasMaxLength(20);

            entity.Property(e => e.Metadata)
                .HasColumnType("jsonb");
        });

        // Configure MessageEmbeddingChunk entity
        builder.Entity<MessageEmbeddingChunk>(entity =>
        {
            entity.ToTable("MessageEmbeddingChunks");

            entity.HasKey(e => e.Id);

            entity.HasIndex(e => e.ConversationId);
            entity.HasIndex(e => new { e.ConversationId, e.ChunkIndex })
                .IsUnique();
            entity.HasIndex(e => e.CgNodeId)
                .HasFilter("\"CgNodeId\" IS NOT NULL");
            entity.HasIndex(e => e.ConceptGraphId);
            entity.HasIndex(e => e.ChunkTimestamp)
                .IsDescending(true);

            entity.HasOne(e => e.Conversation)
                .WithMany()
                .HasForeignKey(e => e.ConversationId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.Property(e => e.Id)
                .IsRequired()
                .HasMaxLength(36);

            entity.Property(e => e.ConversationId)
                .IsRequired()
                .HasMaxLength(36);

            entity.Property(e => e.CgNodeId)
                .HasMaxLength(36);

            entity.Property(e => e.ConceptGraphId)
                .IsRequired()
                .HasMaxLength(36);

            entity.Property(e => e.MessageIds)
                .IsRequired()
                .HasColumnType("jsonb")
                .HasDefaultValue("[]");

            entity.Property(e => e.Content)
                .IsRequired();

            entity.Property(e => e.Embedding)
                .IsRequired()
                .HasColumnType("vector(1536)")
                .HasColumnName("embedding");
        });
    }

    public override int SaveChanges()
    {
        UpdateAuditableEntities();
        return base.SaveChanges();
    }

    public override int SaveChanges(bool acceptAllChangesOnSuccess)
    {
        UpdateAuditableEntities();
        return base.SaveChanges(acceptAllChangesOnSuccess);
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        UpdateAuditableEntities();
        return base.SaveChangesAsync(cancellationToken);
    }

    public override Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess, CancellationToken cancellationToken = default)
    {
        UpdateAuditableEntities();
        return base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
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
