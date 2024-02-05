using Google.Apis.Auth;
using lt_bff.Models.Request;
using lt_bff.Models.Response;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace lt_bff.Controllers
{
    [Route("id")]
    [ApiController]
    public class AccountController : ControllerBase
    {
        private readonly SignInManager<IdentityUser> signInManager;
        private readonly UserManager<IdentityUser> userManager;
        private readonly ILogger<AccountController> logger;

        public AccountController(SignInManager<IdentityUser> signInManager, UserManager<IdentityUser> userManager, ILogger<AccountController> logger)
        {
            this.signInManager = signInManager;
            this.userManager = userManager;
            this.logger = logger;
        }

        [HttpGet("logout")]
        public async Task<IActionResult> LogOut()
        {
            if (User.Identity != null && User.Identity.IsAuthenticated)
            {
                await signInManager.SignOutAsync();
                return Ok();
            }

            return BadRequest();
        }

        [HttpPost("claims")]
        public async Task<IActionResult> AddCustomClaim([FromQuery] string claimKey, [FromQuery] string claimValue)
        {
            if (User.Identity != null && User.Identity.IsAuthenticated)
            {
                var currentUser = await userManager.GetUserAsync(User);
                
                if (currentUser != null)
                    await userManager.AddClaimAsync(currentUser, new Claim(claimKey, claimValue));
                else return BadRequest();

                return Ok();
            }

            return BadRequest();
        }

        [HttpGet("userinfo")]
        public IActionResult GetUserInfo()
        {
            if (User.Identity != null && User.Identity.IsAuthenticated)
            {
                try
                {
                    Dictionary<string, string> allClaims = new();

                    foreach (var claim in User.Claims)
                    {
                        allClaims.Add(claim.Type, claim.Value);
                    }

                    return allClaims.Any() ? Ok(allClaims.Select(k => new { Type = k.Key, Value = k.Value })) : Ok("No claims");
                }
                catch (Exception ex)
                {
                    logger.LogError(ex, ex.Message);
                    return Problem(statusCode: 500, detail: ex.Message);
                }
            }
                return Unauthorized();
        }

        [HttpGet("authstatus")]
        public IActionResult AuthenticationStatus()
        {
            return (User.Identity != null && User.Identity.IsAuthenticated) ? Ok(new AuthStatus(true, User.Identity.Name)) : Ok(new AuthStatus(false, null));
        }

        [HttpPost("google-auth")]
        public async Task<IActionResult> GoogleAuthentication([FromBody] GoogleIdentityToken googleIdentityToken)
        {
            if (googleIdentityToken != null)
            {
                var gjws = new GoogleJsonWebSignature.ValidationSettings
                {
                    Audience = new List<string> { googleIdentityToken.ClientId }
                };

                var payload = await GoogleJsonWebSignature.ValidateAsync(googleIdentityToken.IdentityToken, gjws);

                // If email exists, go ahead and sign in
                var identityUser = await userManager.FindByEmailAsync(payload.Email);
                if (identityUser != null)
                {
                    // check if google-related claims exists, if not add
                    var currentUserClaims = await userManager.GetClaimsAsync(identityUser);
                    var claimKeyList = currentUserClaims.Select(c => c.Type);
                    
                    if (!claimKeyList.Contains("picture"))
                        await userManager.AddClaimAsync(identityUser, new Claim("picture", payload.Picture));

                    if (!claimKeyList.Contains("name"))
                        await userManager.AddClaimAsync(identityUser, new Claim("name", payload.Name));

                    await signInManager.SignInAsync(identityUser, true);
                }
                else
                {
                    // If email doesn't exist, create user, and sign in
                    var newIdentityUser = new IdentityUser
                    {
                        Email = payload.Email,
                        EmailConfirmed = payload.EmailVerified,
                        NormalizedEmail = payload.Email.ToUpper(),
                        UserName = payload.Email,
                        NormalizedUserName = payload.Email.ToUpper(),
                        TwoFactorEnabled = false,
                    };

                    var createdResult = await userManager.CreateAsync(newIdentityUser);
                    if (createdResult.Succeeded)
                    {
                        var newSigningInUser = await userManager.FindByEmailAsync(payload.Email);

                        if (newSigningInUser != null)
                        {
                            // Add new claims
                            await userManager.AddClaimsAsync(newSigningInUser, new List<Claim>
                            {
                                new Claim("picture", payload.Picture),
                                new Claim("name", payload.Name)
                            });

                            // Sign in
                            await signInManager.SignInAsync(newSigningInUser, true);
                        }
                        else throw new Exception("Unable retreiving newly registered user.");
                    } else
                    {
                        var message = createdResult.Errors.Select(e => $"{e.Code}_{e.Description}\n");
                        return BadRequest(message);
                    }
                }

                // if the name claim is different from the existing name, update it
                var nameClaim = User.Claims.FirstOrDefault(c => c.Type == "name");
                var currentUser = await userManager.GetUserAsync(User);
                if (currentUser != null && nameClaim != null && nameClaim.Value != payload.Name)
                {
                    await userManager.ReplaceClaimAsync(currentUser, nameClaim, new Claim("name", payload.Name));
                }

                return Ok(new GoogleLoginSuccess(currentUser!.Id, payload.Name, payload.Email, payload.Picture));
            }

            return BadRequest();
        }
    }
}
