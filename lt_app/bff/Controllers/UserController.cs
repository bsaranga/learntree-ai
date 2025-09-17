using bff.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace bff.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class UserController : ControllerBase
    {
        private readonly ILogger<UserController> logger;

        private ApplicationDbContext _applicationDbContext { get; }

        public UserController(ApplicationDbContext applicationDbContext, ILogger<UserController> logger)
        {
            _applicationDbContext = applicationDbContext;
            this.logger = logger;
        }

        [HttpPost("create", Name = "Post User")]
        public async Task<IActionResult> CreateNewUser([FromBody] ApplicationUser user)
        {
            logger.LogInformation("Hitting POST /create endpoint");
            var existingUser = await _applicationDbContext.ApplicationUsers.FirstOrDefaultAsync(u => u.Id == user.Id);

            if (existingUser != null)
                return BadRequest("User with the same SID already exists.");

            _applicationDbContext.ApplicationUsers.Add(user);
            await _applicationDbContext.SaveChangesAsync();

            return Created();
        }
    }
}
