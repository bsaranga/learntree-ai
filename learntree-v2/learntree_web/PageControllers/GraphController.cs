using Microsoft.AspNetCore.Mvc;

namespace learntree_web;

public class GraphController : Controller
{
    public IActionResult Index()
    {
        return View();
    }
}
