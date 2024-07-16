using Microsoft.AspNetCore.Mvc;

namespace learntree_web;

public class GraphController : Controller
{
    public IActionResult Index(string id)
    {
        if (string.IsNullOrEmpty(id)) {
            return RedirectToAction("NotFound", "");
        }
        ViewData["graphId"] = id;
        return View();
    }
}
