using learntree.application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace learntree.api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SubGraphController : ControllerBase
{
    private readonly ISubGraphService _subGraphService;
    private readonly ILogger<SubGraphController> _logger;

    public SubGraphController(ISubGraphService subGraphService, ILogger<SubGraphController> logger)
    {
        _subGraphService = subGraphService;
        _logger = logger;
    }

    /// <summary>
    /// Gets all subgraph representations for a specific knowledge graph.
    /// </summary>
    [HttpGet("{knowledgeGraphId}")]
    [ProducesResponseType(typeof(IEnumerable<string>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> GetSubGraphs(string knowledgeGraphId, CancellationToken cancellationToken)
    {
        var userId = GetUserId();
        if (userId == null)
        {
            return Unauthorized();
        }

        var subGraphs = await _subGraphService.GetSubGraphsRepresentationAsync(knowledgeGraphId, cancellationToken);
        return Ok(subGraphs);
    }

    private string? GetUserId()
    {
        return User.FindFirstValue(ClaimTypes.NameIdentifier);
    }
}
