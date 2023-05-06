using System.Text.RegularExpressions;

namespace learntree_ai_server.Utilities
{
    /*
    {
      "Electrons": "Negatively charged subatomic particles in an atom",
      "Protons": "Positively charged subatomic particles in an atom",
      "Neutrons": "Neutral subatomic particles in an atom",
      "Atomic structure": "The arrangement of subatomic particles in an atom",
      "Quantum mechanics": "The study of the behavior of particles at the atomic level"
    }
     */
    public class FlatJsonStreamParser
    {
        public List<string> Keys { get; } = new List<string>();
        public List<string> Values { get; } = new List<string>();

        private bool objectCaptureStarted = false;

        private bool propertyCaptureStarted = false;

        private bool valueCaptureStarted = false;

        private string assembledJsonString = "";

        public void ParseChunk(string chunk)
        {

        }

        public bool ParseBeginning(string chunk)
        {
            var regex = new Regex("^\\{(?!.*\\{)");
            return regex.IsMatch(chunk.TrimStart());
        }

        public bool ParseEnd(string chunk)
        {
            var regex = new Regex("(?<!\\}.*)\\}$");
            return regex.IsMatch(chunk.TrimEnd());
        }

        public bool ParseDelimiterStart(string chunk)
        {
            var regex = new Regex("^\\s*\\\".+");
            return regex.IsMatch(chunk);
        }
    }
}
