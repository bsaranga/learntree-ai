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

    public DbSet<KnowledgeGraph> KnowledgeGraphs { get; set; }

    public DbSet<ModelPricing> ModelPricings { get; set; }

    public DbSet<KnowledgeGraphSubGraph> KnowledgeGraphSubGraphs { get; set; }
    public DbSet<KnowledgeGraphSubGraphNodeIndex> KnowledgeGraphSubGraphNodeIndices { get; set; }
    public DbSet<KnowledgeGraphSubGraphEdgeIndex> KnowledgeGraphSubGraphEdgeIndices { get; set; }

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

        // Configure KnowledgeGraph entity (maps to existing ConceptMaps table)
        builder.Entity<KnowledgeGraph>(entity =>
        {
            entity.ToTable("KnowledgeGraphs"); // Keep existing table name until migration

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

        // Configure KnowledgeGraphSubGraph entity (maps to existing ConceptMapSubGraph table)
        builder.Entity<KnowledgeGraphSubGraph>(entity =>
        {
            entity.ToTable("KnowledgeGraphSubGraph"); // Keep existing table name until migration

            entity.HasKey(e => e.Id);

            entity.HasIndex(e => e.KnowledgeGraphId);

            entity.Property(e => e.KnowledgeGraphId);

            entity.Property(e => e.IsFull)
                .HasDefaultValue(false);

            entity.HasOne(e => e.KnowledgeGraph)
                .WithMany()
                .HasForeignKey(e => e.KnowledgeGraphId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.Property(e => e.GraphData)
                .IsRequired()
                .HasColumnType("jsonb");
        });

        // Configure KnowledgeGraphSubGraphNodeIndex entity (maps to existing table)
        builder.Entity<KnowledgeGraphSubGraphNodeIndex>(entity =>
        {
            entity.ToTable("KnowledgeGraphSubGraphNodeIndex"); // Keep existing table name until migration

            entity.HasKey(e => new { e.NodeId, e.SubgraphId });

            entity.HasIndex(e => e.SubgraphId);

            entity.HasOne(e => e.KnowledgeGraphSubGraph)
                .WithMany()
                .HasForeignKey(e => e.SubgraphId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.Property(e => e.NodeData)
                .IsRequired()
                .HasColumnType("jsonb");
        });

        // Configure KnowledgeGraphSubGraphEdgeIndex entity (maps to existing table)
        builder.Entity<KnowledgeGraphSubGraphEdgeIndex>(entity =>
        {
            entity.ToTable("KnowledgeGraphSubGraphEdgeIndex"); // Keep existing table name until migration

            entity.HasKey(e => new { e.EdgeId, e.SubgraphId });

            entity.HasIndex(e => e.SubgraphId);

            entity.HasOne(e => e.KnowledgeGraphSubGraph)
                .WithMany()
                .HasForeignKey(e => e.SubgraphId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.Property(e => e.EdgeData)
                .HasColumnType("jsonb");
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
