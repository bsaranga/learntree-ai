using learntree_data;
using Microsoft.AspNetCore.Mvc;

namespace learntree_web;

[Route("api/[controller]")]
[ApiController]
public class MainController : ControllerBase
{
    private readonly ApplicationDbContext context;

    public MainController(ApplicationDbContext context)
    {
        this.context = context;
    }

    [HttpGet("app_version")]
    public async Task<IActionResult> AddApplicationName([FromQuery] string applicationName)
    {
        context.ApplicationMetadata.Add(new ApplicationMetadata
        {
            ApplicationName = applicationName
        });

        await context.SaveChangesAsync();

        return CreatedAtAction("AddApplicationName", new { applicationName });
    }
}
