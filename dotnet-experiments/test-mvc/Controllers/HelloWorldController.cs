using Microsoft.AspNetCore.Mvc;
using test_mvc.Models;

namespace test_mvc;

public class HelloWorldController : Controller
{
    public IActionResult Index()
    {
        return View();
    }

    public IActionResult Welcome(string name, int numTimes = 1, bool active = false)
    {        
        var welcomeModel = new WelcomeModel(name, numTimes, active);

        return View(welcomeModel);
    }
}
