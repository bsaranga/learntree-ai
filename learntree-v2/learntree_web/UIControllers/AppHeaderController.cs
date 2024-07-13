using Microsoft.AspNetCore.Mvc;

namespace learntree_web;

public class AppHeaderController : Controller
{
    public IActionResult ProfileDropDown()
    {
        return View("~/Views/UI/AppHeader/ProfileDropDown.cshtml");
    }
}
