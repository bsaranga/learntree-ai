using System.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using learntree_web.ViewModels;
using Microsoft.AspNetCore.Authorization;

namespace learntree_web.Controllers;

[Authorize]
public class HomeController : Controller
{
    private readonly ILogger<HomeController> _logger;

    public HomeController(ILogger<HomeController> logger)
    {
        _logger = logger;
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
        return View();
    }

    [HttpPost("/login")]
    [AllowAnonymous]
    public IActionResult Login(LoginViewModel login) {
        var loginn_ = login;
        return View();
    }

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error()
    {
        return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
    }
}
