using Microsoft.EntityFrameworkCore;

namespace learntree_data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
    {
        
    }

    public DbSet<ApplicationMetadata> ApplicationMetadata { get; set; }
}
