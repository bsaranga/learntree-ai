using lt_api.DTOs;
using Microsoft.EntityFrameworkCore;

namespace lt_api.DbAbstractions.Repositories
{
    public class ConceptMapRepository
    {
        private readonly ApplicationDbContext _context;

        public ConceptMapRepository(ApplicationDbContext context)
        {
            _context = context;
        }
    }
}
