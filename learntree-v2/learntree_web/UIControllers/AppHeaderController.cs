using Microsoft.AspNetCore.Mvc;

namespace learntree_web;

public class AppHeaderController : Controller
{
    public IActionResult ProfileDropDown(string xPos, string yPos)
    {
        ViewData["xPos"] = xPos;
        ViewData["yPos"] = yPos;
        return View("~/Views/UI/AppHeader/ProfileDropDown.cshtml");
    }
}
