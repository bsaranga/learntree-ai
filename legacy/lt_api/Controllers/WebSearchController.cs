using lt_api.Services.Contracts;
using Microsoft.AspNetCore.Mvc;

namespace lt_api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class WebSearchController : ControllerBase
    {
        private readonly IWebSearch webSearch;

        public WebSearchController(IWebSearch webSearch)
        {
            this.webSearch = webSearch;
        }

        [HttpGet]
        public async Task<IActionResult> Search([FromQuery] string query)
        {
            try
            {
                var searchResults = await webSearch.Search(query);
                return Ok(searchResults);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }
    }
}
