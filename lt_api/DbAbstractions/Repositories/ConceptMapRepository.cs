using lt_api.DbAbstractions.Models;
using lt_api.DTOs;
using lt_api.Utilities;
using Microsoft.EntityFrameworkCore;

namespace lt_api.DbAbstractions.Repositories
{
    public class ConceptMapRepository
    {
        private readonly ApplicationDbContext _context;
        private readonly AuthorizationUtils authorizationUtils;
        private readonly ILogger<ConceptMapRepository> logger;

        public ConceptMapRepository(ILogger<ConceptMapRepository> logger, ApplicationDbContext context, AuthorizationUtils authorizationUtils)
        {
            this.logger = logger;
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
                conceptMap.LastExplored = DateTime.UtcNow;
                _context.SaveChanges();
                return true;
            }
        }

        public async Task<bool> UpsertGraphData(Guid conceptMapId, string graphData)
        {
            try
            {
                var existingEntry = await _context.GraphData.FirstOrDefaultAsync(g => g.FkConceptMapId == conceptMapId);
                if (existingEntry != null)
                {
                    existingEntry.GraphJson = graphData;
                    existingEntry.Timestamp = DateTime.UtcNow;

                    _context.GraphData.Update(existingEntry);
                } else
                {
                    var _graphData = new GraphData
                    {
                        FkConceptMapId = conceptMapId,
                        GraphJson = graphData,
                        Timestamp = DateTime.UtcNow
                    };

                    _context.GraphData.Add(_graphData);
                }

                await _context.SaveChangesAsync();
                return true;
            }
            catch (Exception ex)
            {
                logger.LogError(ex, ex.Message);
                return false;
            }
        }

        public async Task<GraphDataDTO?> GetGraphData(Guid guid)
        {
            try
            {
                var graphData = await _context.GraphData.SingleOrDefaultAsync(g => g.FkConceptMapId == guid);

                if (graphData != null)
                    return new GraphDataDTO
                    {
                        GraphJson = graphData?.GraphJson,
                        Timestamp = graphData!.Timestamp
                    };

                return null;
            }
            catch (Exception ex)
            {
                logger.LogError(ex, ex.Message);
                throw;
            }
        }

        public async Task<ConceptMapDTO> GetConceptMapMeta(Guid guid)
        {
            try
            {
                var conceptMap = await _context.ConceptMaps.SingleOrDefaultAsync(c => c.Id == guid);
                
                if (conceptMap == null)
                    throw new Exception("Concept map not found");
                
                return conceptMap.ToDTO();
            }
            catch (Exception ex)
            {
                logger.LogError(ex, ex.Message);
                throw;
            }
        }

        public async Task<List<ExploredConceptMapDTO>> GetExploredConceptMaps()
        {
            try
            {
                var exploredCmaps = await _context.ConceptMaps.Where(c => c.UserId == authorizationUtils.GetUserId() && c.Explored).ToListAsync();
                return exploredCmaps.Select(c => new ExploredConceptMapDTO(c.Id, c.Topic, c.Field, c.LastExplored, c.CreatedOn)).ToList();
            }
            catch (Exception ex)
            {
                logger.LogError(ex, ex.Message);
                throw;
            }
        }

        public async Task<bool> UnexploreConceptMap(Guid conceptMapId)
        {
            try
            {
                var cmapToBeDeleted = await _context.ConceptMaps.Where(cmap => cmap.Id == conceptMapId && cmap.UserId == authorizationUtils.GetUserId())
                                                                .SingleOrDefaultAsync();
                
                var graphData = await _context.GraphData.Where(g => g.FkConceptMapId == conceptMapId).SingleOrDefaultAsync();

                if (cmapToBeDeleted != null)
                {
                    cmapToBeDeleted.Explored = false;
                    cmapToBeDeleted.LastExplored = null;

                    if (graphData != null)
                        _context.GraphData.Remove(graphData);

                    await _context.SaveChangesAsync();
                    return true;
                }

                return false;
            }
            catch (Exception ex)
            {
                logger.LogError(ex, ex.Message);
                throw;
            }
        }
    }
}
