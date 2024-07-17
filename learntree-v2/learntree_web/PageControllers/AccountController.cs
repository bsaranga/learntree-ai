using Microsoft.AspNetCore.Mvc;

namespace learntree_web;

public class AccountController : Controller
{
    [HttpPost]
    public IActionResult CreateUser() {
        return RedirectToAction("Index", "Home");
    }
}
