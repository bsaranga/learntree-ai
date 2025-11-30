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
            entity.HasIndex(e => e.RequestedAt);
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

            entity.Property(e => e.Cost)
                .HasColumnType("decimal(18,8)");

            entity.Property(e => e.ErrorMessage)
                .HasMaxLength(2000);

            entity.Property(e => e.IpAddress)
                .HasMaxLength(45);

            entity.Property(e => e.UserAgent)
                .HasMaxLength(512);

            entity.Property(e => e.CorrelationId)
                .HasMaxLength(64);

            entity.Ignore(e => e.TotalTokens);
            entity.Ignore(e => e.IsSuccess);
        });
    }
}
