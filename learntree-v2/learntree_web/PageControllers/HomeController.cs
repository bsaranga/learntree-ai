using System.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using learntree_web.ViewModels;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;

namespace learntree_web.Controllers;

[Authorize]
public class HomeController : Controller
{
    private readonly ILogger<HomeController> _logger;
    private readonly UserManager<IdentityUser> userManager;
    private readonly SignInManager<IdentityUser> signInManager;

    public HomeController(ILogger<HomeController> logger, UserManager<IdentityUser> userManager, SignInManager<IdentityUser> signInManager)
    {
        _logger = logger;
        this.userManager = userManager;
        this.signInManager = signInManager;
    }

    public IActionResult Index()
    {
        return View();
    }

    [Route("/NotFound")]
    [AllowAnonymous]
    public IActionResult CustomNotFound()
    {
        return View("404", new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
    }

    [Route("/profile")]
    public IActionResult Profile()
    {
        return View();
    }

    [Route("/settings")]
    public IActionResult Settings() {
        
        return View();
    }

    [Route("/login")]
    [AllowAnonymous]
    public IActionResult Login() {
        if (signInManager.IsSignedIn(signInManager.Context.User)) {
            return RedirectToAction("Index");
        }
        return View();
    }

    public async Task<IActionResult> Logout() {
        await signInManager.SignOutAsync();
        return RedirectToAction("Index");
    }

    [HttpPost("/login")]
    [AllowAnonymous]
    public async Task<IActionResult> Login(LoginViewModel login) {
        
        if (ModelState.IsValid) {
            var user = await userManager.FindByEmailAsync(login.Email!);
            if (user != null) {
                var result = await signInManager.PasswordSignInAsync(user, login.Password!, false, false);
                if (result.Succeeded) {
                    return RedirectToAction("Index");
                } else {
                    ModelState.AddModelError("Email", "Login failed, invalid Email or Password");
                }
            } else {
                ModelState.AddModelError("Email", "The email doesn't exist in our system. Try registering first.");
            }
        }
        return View();
    }

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error()
    {
        return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
    }
}
