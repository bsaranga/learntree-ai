using learntree.application.DTOs.ConceptGraph;
using learntree.application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace learntree.api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ConceptGraphController : ControllerBase
{
    private readonly IConceptGraphService _conceptGraphService;
    private readonly ILogger<ConceptGraphController> _logger;

    public ConceptGraphController(IConceptGraphService conceptGraphService, ILogger<ConceptGraphController> logger)
    {
        _conceptGraphService = conceptGraphService;
        _logger = logger;
    }

    /// <summary>
    /// Gets all concept graphs for the authenticated user.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<ConceptGraphResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        var userId = GetUserId();
        if (userId == null)
        {
            return Unauthorized();
        }

        var conceptGraphs = await _conceptGraphService.GetAllAsync(userId, cancellationToken);
        return Ok(conceptGraphs);
    }

    /// <summary>
    /// Gets a specific concept graph by ID.
    /// </summary>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(ConceptGraphResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById(string id, CancellationToken cancellationToken)
    {
        var userId = GetUserId();
        if (userId == null)
        {
            return Unauthorized();
        }

        var conceptGraph = await _conceptGraphService.GetByIdAsync(id, userId, cancellationToken);
        if (conceptGraph == null)
        {
            return NotFound();
        }

        return Ok(conceptGraph);
    }

    /// <summary>
    /// Updates an existing concept graph.
    /// </summary>
    [HttpPut("{id}")]
    [ProducesResponseType(typeof(ConceptGraphResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Update(string id, [FromBody] UpdateConceptGraphRequest request, CancellationToken cancellationToken)
    {
        var userId = GetUserId();
        if (userId == null)
        {
            return Unauthorized();
        }

        var conceptGraph = await _conceptGraphService.UpdateAsync(id, request, userId, cancellationToken);
        if (conceptGraph == null)
        {
            return NotFound();
        }

        return Ok(conceptGraph);
    }

    /// <summary>
    /// Deletes a concept graph.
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

        var deleted = await _conceptGraphService.DeleteAsync(id, userId, cancellationToken);
        if (!deleted)
        {
            return NotFound();
        }

        return NoContent();
    }

    private string? GetUserId()
    {
        return User.FindFirstValue(ClaimTypes.NameIdentifier);
    }
}
