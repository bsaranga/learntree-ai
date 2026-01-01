using learntree.application.DTOs.ConceptMap;
using learntree.application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace learntree.api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ConceptMapController : ControllerBase
{
    private readonly IConceptMapService _conceptMapService;
    private readonly ILogger<ConceptMapController> _logger;

    public ConceptMapController(IConceptMapService conceptMapService, ILogger<ConceptMapController> logger)
    {
        _conceptMapService = conceptMapService;
        _logger = logger;
    }

    /// <summary>
    /// Gets all concept maps for the authenticated user.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<ConceptMapResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        var userId = GetUserId();
        if (userId == null)
        {
            return Unauthorized();
        }

        var conceptMaps = await _conceptMapService.GetAllAsync(userId, cancellationToken);
        return Ok(conceptMaps);
    }

    /// <summary>
    /// Gets a specific concept map by ID.
    /// </summary>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(ConceptMapResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById(string id, CancellationToken cancellationToken)
    {
        var userId = GetUserId();
        if (userId == null)
        {
            return Unauthorized();
        }

        var conceptMap = await _conceptMapService.GetByIdAsync(id, userId, cancellationToken);
        if (conceptMap == null)
        {
            return NotFound();
        }

        return Ok(conceptMap);
    }

    /// <summary>
    /// Updates an existing concept map.
    /// </summary>
    [HttpPut("{id}")]
    [ProducesResponseType(typeof(ConceptMapResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Update(string id, [FromBody] UpdateConceptMapRequest request, CancellationToken cancellationToken)
    {
        var userId = GetUserId();
        if (userId == null)
        {
            return Unauthorized();
        }

        var conceptMap = await _conceptMapService.UpdateAsync(id, request, userId, cancellationToken);
        if (conceptMap == null)
        {
            return NotFound();
        }

        return Ok(conceptMap);
    }

    /// <summary>
    /// Deletes a concept map.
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

        var deleted = await _conceptMapService.DeleteAsync(id, userId, cancellationToken);
        if (!deleted)
        {
            return NotFound();
        }

        return NoContent();
    }

    /// <summary>
    /// Checks if a concept map has been initialized with subgraph data.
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

        var conceptMapExists = await _conceptMapService.GetByIdAsync(id, userId, cancellationToken);
        if (conceptMapExists == null)
        {
            return NotFound();
        }

        var isInitialized = await _conceptMapService.IsInitializedAsync(id, userId, cancellationToken);
        return Ok(isInitialized);
    }

    private string? GetUserId()
    {
        return User.FindFirstValue(ClaimTypes.NameIdentifier);
    }
}
