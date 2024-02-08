using lt_api.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace lt_api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ConceptMapController : ControllerBase
    {
        [HttpPost]
        public IActionResult AddConceptMap([FromBody] ConceptMapDTO conceptMapDTO)
        {
            return Created();
        }
    }
}
