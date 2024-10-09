using lt_api.DbAbstractions.Repositories;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Text;

namespace lt_api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ConceptMapController : ControllerBase
    {
        private readonly ILogger<ConceptMapRepository> logger;
        private readonly ConceptMapRepository conceptMapRepository;

        public ConceptMapController(ILogger<ConceptMapRepository> logger, ConceptMapRepository conceptMapRepository)
        {
            this.logger = logger;
            this.conceptMapRepository = conceptMapRepository;
        }

        [HttpPost]
        public async Task<IActionResult> UpsertGraphDataToConceptMap([FromQuery] string conceptMapId)
        {
            string data;
            
            using (StreamReader reader = new StreamReader(Request.Body, Encoding.UTF8))
            {
                data =  await reader.ReadToEndAsync();
            }

            bool result = await conceptMapRepository.UpsertGraphData(Guid.Parse(conceptMapId), data);

            return result ? Created() : Problem(statusCode: 500);
        }

        [HttpGet("graph-data")]
        public async Task<IActionResult> GetGraphData([FromQuery] string conceptMapId)
        {
            try
            {
                 var graphData = await conceptMapRepository.GetGraphData(Guid.Parse(conceptMapId));
                return Ok(graphData);
            }
            catch (Exception ex)
            {
                logger.LogError(ex, ex.Message);
                return BadRequest();
            }
        }

        [HttpGet("mark-as-explored")]
        public IActionResult MarkAsExplored([FromQuery] string conceptMapId)
        {
            try
            {
                bool result = conceptMapRepository.MarkConceptMapAsExplored(Guid.Parse(conceptMapId));
                return Ok(result);
            }
            catch (Exception ex)
            {
                logger.LogError(ex, ex.Message);
                return BadRequest();
            }
        }

        [HttpGet("cmap-meta")]
        public async Task<IActionResult> GetConceptMapMeta([FromQuery] string conceptMapId)
        {
            try
            {
                var cmapMeta = await conceptMapRepository.GetConceptMapMeta(Guid.Parse(conceptMapId));
                return Ok(cmapMeta);
            }
            catch (Exception ex)
            {
                logger.LogError(ex, ex.Message);
                return BadRequest();
            }
        }

        [HttpGet("explored-cmaps")]
        public async Task<IActionResult> GetExploredConceptMaps()
        {
            try
            {
                var exploredConceptMaps = await conceptMapRepository.GetExploredConceptMaps();
                return Ok(exploredConceptMaps);
            }
            catch (Exception ex)
            {
                logger.LogError(ex, ex.Message);
                return BadRequest();
            }
        }

        [HttpDelete("unexplore-cmap")]
        public async Task<IActionResult> UnexploreConceptMap([FromQuery] string conceptMapId)
        {
            try
            {
                bool result = await conceptMapRepository.UnexploreConceptMap(Guid.Parse(conceptMapId));
                return Ok(result);
            }
            catch (Exception ex)
            {
                logger.LogError(ex, ex.Message);
                return BadRequest();
            }
        }
    }
}
