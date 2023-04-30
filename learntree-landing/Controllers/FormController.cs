using Microsoft.AspNetCore.Mvc;

namespace learntree_landing.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class FormController : ControllerBase
    {
        [HttpPost("sub")]
        public IActionResult FormSubmission([FromBody] FormBodyModel model)
        {
            Console.WriteLine("GOT FORM");
            return Ok(model);
        }
    }

    public class FormBodyModel {
        public string Key { get; set; }
        public string Value { get; set; }
    }
}