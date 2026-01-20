using learntree.application.DTOs.KnowledgeGraph;
using learntree.application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace learntree.api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class KnowledgeGraphController : ControllerBase
{
    private readonly IKnowledgeGraphService _knowledgeGraphService;
    private readonly ILogger<KnowledgeGraphController> _logger;

    public KnowledgeGraphController(IKnowledgeGraphService knowledgeGraphService, ILogger<KnowledgeGraphController> logger)
    {
        _knowledgeGraphService = knowledgeGraphService;
        _logger = logger;
    }

    /// <summary>
    /// Gets all knowledge graphs for the authenticated user.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<KnowledgeGraphResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        var userId = GetUserId();
        if (userId == null)
        {
            return Unauthorized();
        }

        var knowledgeGraphs = await _knowledgeGraphService.GetAllAsync(userId, cancellationToken);
        return Ok(knowledgeGraphs);
    }

    /// <summary>
    /// Gets a specific knowledge graph by ID.
    /// </summary>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(KnowledgeGraphResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById(string id, CancellationToken cancellationToken)
    {
        var userId = GetUserId();
        if (userId == null)
        {
            return Unauthorized();
        }

        var knowledgeGraph = await _knowledgeGraphService.GetByIdAsync(id, userId, cancellationToken);
        if (knowledgeGraph == null)
        {
            return NotFound();
        }

        return Ok(knowledgeGraph);
    }

    /// <summary>
    /// Updates an existing knowledge graph.
    /// </summary>
    [HttpPut("{id}")]
    [ProducesResponseType(typeof(KnowledgeGraphResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Update(string id, [FromBody] UpdateKnowledgeGraphRequest request, CancellationToken cancellationToken)
    {
        var userId = GetUserId();
        if (userId == null)
        {
            return Unauthorized();
        }

        var knowledgeGraph = await _knowledgeGraphService.UpdateAsync(id, request, userId, cancellationToken);
        if (knowledgeGraph == null)
        {
            return NotFound();
        }

        return Ok(knowledgeGraph);
    }

    /// <summary>
    /// Deletes a knowledge graph.
    /// </summary>
    [HttpDelete("{id}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(string id, CancellationToken cancellationToken)
    {
        var userId = GetUserId();
        if (userId == null)
        {
            return Unauthorized();
        }

        var deleted = await _knowledgeGraphService.DeleteAsync(id, userId, cancellationToken);
        if (!deleted)
        {
            return NotFound();
        }

        return NoContent();
    }

    /// <summary>
    /// Checks if a knowledge graph has been initialized with subgraph data.
    /// </summary>
    [HttpGet("{id}/initialized")]
    [ProducesResponseType(typeof(bool), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> IsInitialized(string id, CancellationToken cancellationToken)
    {
        var userId = GetUserId();
        if (userId == null)
        {
            return Unauthorized();
        }

        var knowledgeGraphExists = await _knowledgeGraphService.GetByIdAsync(id, userId, cancellationToken);
        if (knowledgeGraphExists == null)
        {
            return NotFound();
        }

        var isInitialized = await _knowledgeGraphService.IsInitializedAsync(id, userId, cancellationToken);
        return Ok(isInitialized);
    }

    private string? GetUserId()
    {
        return User.FindFirstValue(ClaimTypes.NameIdentifier);
    }
}
