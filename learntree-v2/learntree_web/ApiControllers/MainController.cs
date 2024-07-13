using Microsoft.AspNetCore.Mvc;

namespace learntree_web;

[Route("api/[controller]")]
[ApiController]
public class MainController : ControllerBase
{
    [HttpGet]
    public IActionResult MainResult()
    {
        return Ok(new {
            message = "Hello, World!"
        });
    }
}
