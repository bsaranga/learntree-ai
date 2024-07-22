using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace learntree_web;

public class AccountController : Controller
{
    private readonly ILogger<AccountController> logger;
    private readonly UserManager<IdentityUser> userManager;

    public AccountController(ILogger<AccountController> logger, UserManager<IdentityUser> userManager)
    {
        this.logger = logger;
        this.userManager = userManager;
    }

    public IActionResult Register()
    {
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
                string [] errorCodes = { };
                
                foreach (var error in identityUserResult.Errors) {
                    ModelState.AddModelError(error.Code, error.Description);
                    errorCodes.Append(error.Code);
                }

                ViewBag.ErrorCodes = errorCodes;
            }
        }

        return View("Register", model);
    }
}
