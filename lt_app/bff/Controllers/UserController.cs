using bff.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace bff.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UserController : ControllerBase
    {
        private ApplicationDbContext _applicationDbContext { get; }

        public UserController(ApplicationDbContext applicationDbContext)
        {
            _applicationDbContext = applicationDbContext;
        }

        [HttpPost("create", Name = "Post User")]
        public async Task<IActionResult> CreateNewUser([FromBody] ApplicationUser user)
        {
            var existingUser = await _applicationDbContext.ApplicationUsers.FirstOrDefaultAsync(u => u.Sid == user.Sid);

            if (existingUser != null)
                return BadRequest("User with the same SID already exists.");

            _applicationDbContext.ApplicationUsers.Add(user);
            await _applicationDbContext.SaveChangesAsync();

            return Created();
        }
    }
}
