using System.ComponentModel.DataAnnotations;
using System.Diagnostics;

namespace sample_console_client
{
    internal class Class1 : IValidatableObject
    {
        public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
        {
            throw new NotImplementedException();
        }
    }
}
