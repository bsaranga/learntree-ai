using lt_api.DbAbstractions.Models;
using Microsoft.EntityFrameworkCore;

namespace lt_api.DbAbstractions
{
    public class ApplicationDbContext : DbContext
    {
        private readonly IConfiguration configuration;

        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options, IConfiguration configuration) : base(options)
        {
            this.configuration = configuration;
        }

        public DbSet<ChatEntry> ChatEntries { get; set; }
        public DbSet<ConceptMap> ConceptMaps { get; set; }
        public DbSet<GraphData> GraphData { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            #region ChatEntry

            modelBuilder.Entity<ChatEntry>()
                        .Property(c => c.Id)
                        .IsRequired();

            modelBuilder.Entity<ChatEntry>()
                        .Property(c => c.UserId)
                        .IsRequired();

            #endregion ChatEntry

            #region ConceptMap

            modelBuilder.Entity<ConceptMap>()
                        .Property(c => c.Id)
                        .IsRequired();

            modelBuilder.Entity<ConceptMap>()
                        .Property(c => c.UserId)
                        .IsRequired();

            modelBuilder.Entity<ConceptMap>()
                        .Property(c => c.Topic)
                        .IsRequired();

            modelBuilder.Entity<ConceptMap>()
                        .Property(c => c.Field)
                        .IsRequired();

            modelBuilder.Entity<ConceptMap>()
                        .Property(c => c.LastExplored)
                        .HasDefaultValue(null);

            #endregion ConceptMap

            #region GraphData

            modelBuilder.Entity<GraphData>()
                        .HasKey(g => g.Id);

            modelBuilder.Entity<GraphData>()
                        .Property(g => g.Id)
                        .UseIdentityColumn();

            modelBuilder.Entity<GraphData>()
                        .Property(g => g.Timestamp)
                        .IsRequired();

            modelBuilder.Entity<GraphData>()
                        .Property(g => g.GraphJson)
                        .IsRequired();

            modelBuilder.Entity<GraphData>()
                        .HasOne(g => g.ConceptMap)
                        .WithMany(c => c.GraphData)
                        .HasForeignKey(g => g.FkConceptMapId)
                        .IsRequired();
            #endregion
        }

        public override int SaveChanges(bool acceptAllChangesOnSuccess)
        {
            OnBeforeSaving();
            return base.SaveChanges(acceptAllChangesOnSuccess);
        }

        public override int SaveChanges()
        {
            OnBeforeSaving();
            return base.SaveChanges();
        }

        public override async Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess, CancellationToken cancellationToken = default)
        {
            OnBeforeSaving();
            return await base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
        }

        public override async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            OnBeforeSaving();
            return await base.SaveChangesAsync(cancellationToken);
        }

        private void OnBeforeSaving()
        {
            var entries = ChangeTracker.Entries();
            var utcNow = DateTime.UtcNow;

            foreach (var entry in entries)
            {
                if (entry.Entity is BaseModel trackable)
                {
                    switch (entry.State)
                    {
                        case EntityState.Modified:
                            trackable.UpdatedOn = utcNow;
                            entry.Property("CreatedOn").IsModified = false;
                            break;

                        case EntityState.Added:
                            trackable.CreatedOn = utcNow;
                            trackable.UpdatedOn = utcNow;
                            break;
                    }
                }
            }
        }
    }
}
