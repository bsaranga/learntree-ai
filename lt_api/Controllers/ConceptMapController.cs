using lt_api.DbAbstractions.Repositories;
using lt_api.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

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
        public IActionResult AddConceptMap([FromBody] ConceptMapDTO conceptMapDTO)
        {
            return Created();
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
    }
}
