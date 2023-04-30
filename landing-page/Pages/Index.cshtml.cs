using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Mvc.RazorPages;

namespace landing_page.Pages;

public class IndexModel : PageModel
{
    public string Greeting = "Hello World!";
    private readonly ILogger<IndexModel> _logger;

    public IndexModel(ILogger<IndexModel> logger)
    {
        _logger = logger;
    }

    public void OnGet()
    {
        
    }

    public IActionResult OnPost() {
        Console.WriteLine("Hello World...");
        return Page();
    }
}
