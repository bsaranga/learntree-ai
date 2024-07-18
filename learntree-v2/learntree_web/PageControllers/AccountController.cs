using Microsoft.AspNetCore.Mvc;

namespace learntree_web;

public class AccountController : Controller
{
    private readonly ILogger<AccountController> logger;

    public AccountController(ILogger<AccountController> logger)
    {
        this.logger = logger;
    }

    public IActionResult Register()
    {
        return View();
    }

    [HttpPost]
    public IActionResult CreateUser([FromForm] RegisterUserViewModel model) {
        
        if (ModelState.IsValid) {
            return RedirectToAction("Index", "Home");
        }

        return View("Register", model);
    }
}
