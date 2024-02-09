using lt_api.DTOs;
using lt_api.Utilities;

namespace lt_api.DbAbstractions.Repositories
{
    public class ConceptMapRepository
    {
        private readonly ApplicationDbContext _context;
        private readonly AuthorizationUtils authorizationUtils;

        public ConceptMapRepository(ApplicationDbContext context, AuthorizationUtils authorizationUtils)
        {
            _context = context;
            this.authorizationUtils = authorizationUtils;
        }

        public Guid AddConceptMap(ConceptMapDTO conceptMapDTO)
        {
            var conceptMap = conceptMapDTO.ToConceptMapDBModel(authorizationUtils.GetUserId());

            _context.ConceptMaps.Add(conceptMap);
            _context.SaveChanges();

            return conceptMap.Id;
        }

        public List<Guid> AddConceptMaps(List<ConceptMapDTO> conceptMapDTOs)
        {
            var conceptMaps = conceptMapDTOs.Select(c => c.ToConceptMapDBModel(authorizationUtils.GetUserId())).ToList();

            _context.ConceptMaps.AddRange(conceptMaps);
            _context.SaveChanges();

            return conceptMaps.Select(c => c.Id).ToList();
        }

        public List<ConceptMapDTO> GetConceptMapsForUser()
        {
            var conceptMaps = _context.ConceptMaps.Where(c => c.UserId == authorizationUtils.GetUserId()).ToList();
            return conceptMaps.Select(c => new ConceptMapDTO(c.Id.ToString(), c.Topic, c.Field, c.Explored)).ToList();
        }

        public bool MarkConceptMapAsExplored(Guid conceptMapId)
        {
            var conceptMap = _context.ConceptMaps.SingleOrDefault(c => c.Id == conceptMapId && c.UserId == authorizationUtils.GetUserId());
            if (conceptMap == null)
                return false;
            else
            {
                conceptMap.Explored = true;
                _context.SaveChanges();
                return true;
            }
        }
    }
}
