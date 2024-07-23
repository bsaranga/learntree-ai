using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace learntree_web;

public class AccountController : Controller
{
    private readonly ILogger<AccountController> logger;
    private readonly UserManager<IdentityUser> userManager;
    private readonly SignInManager<IdentityUser> signInManager;

    public AccountController(ILogger<AccountController> logger, 
        UserManager<IdentityUser> userManager, 
        SignInManager<IdentityUser> signInManager)
    {
        this.logger = logger;
        this.userManager = userManager;
        this.signInManager = signInManager;
    }

    public IActionResult Register()
    {
        if (signInManager.IsSignedIn(signInManager.Context.User)) {
            return RedirectToAction("Index", "Home");
        }
        
        return View();
    }

    [HttpPost]
    public async Task<IActionResult> CreateUser([FromForm] RegisterUserViewModel model) {
        
        if (ModelState.IsValid) {
            var user = new IdentityUser { UserName = model.Email, Email = model.Email };
            var identityUserResult = await userManager.CreateAsync(user, model.Password!);

            if (identityUserResult.Succeeded) {
                return RedirectToAction("Index", "Home");
            } else {
                foreach (var error in identityUserResult.Errors) {
                    if (error.Code == "DuplicateEmail") {
                        ModelState.AddModelError("Email", error.Description);
                    }
                }
            }
        }

        return View("Register", model);
    }
}
