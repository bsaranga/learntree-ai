using System;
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

        private string cache = string.Empty;

        private int line = 0;

        public void ParseChunk(string chunk)
        {
            if (ParseObjectBeginning(chunk))
            {
                if (objectCaptureStarted)
                    throw new Exception("Parser Error: Nested objects are not allowed.");
                objectCaptureStarted = true;

                var index = chunk.IndexOf('{');
                chunk = chunk.Substring(index + 1).TrimStart();

                line += 1;
            }

            if (ParseDelimiterStart(chunk))
            {
                if (propertyCaptureStarted && chunk.Length == 1)
                    goto delimEnd;

                if (!valueCaptureStarted)
                    propertyCaptureStarted = true;

                var index = chunk.IndexOf('"');
                chunk = chunk.Substring(index + 1);
                cache += chunk;
                chunk = string.Empty;
            }

            if (ParseSeperator(chunk))
            {
                if (ParseDelimiterBeforeSeperator(chunk))
                {
                    var index = chunk.IndexOf('"');
                    cache += chunk.Substring(0, index);
                    Keys.Add(cache);
                    cache = string.Empty;
                    chunk = chunk.Substring(index + 1);

                    propertyCaptureStarted = false;
                }

                if (ParseDelimiterAfterSeperator(chunk))
                {
                    var index = chunk.IndexOf(":");
                    chunk = chunk.Substring(index + 1).TrimStart();
                    index = chunk.IndexOf('"');
                    chunk = chunk.Substring(index + 1);

                    valueCaptureStarted = true;
                }
            }

            delimEnd:
            if (ParseDelimiterEnd(chunk))
            {
                var index = chunk.IndexOf('"');
                cache += chunk.Substring(0, index);
                chunk = chunk.Substring(index + 1);

                if (propertyCaptureStarted)
                {
                    Keys.Add(cache);
                    cache = string.Empty;
                    propertyCaptureStarted = false;
                }
                if (valueCaptureStarted)
                {
                    Values.Add(cache);
                    cache = string.Empty;
                    valueCaptureStarted = false;
                }
            }

            if (ParseEndOfLine(chunk))
            {
                chunk = string.Empty;
                line += 1;
            }

            cache += chunk;
        }

        public bool ParseObjectBeginning(string chunk)
        {
            var regex = new Regex("^\\{(?!.*\\{)");
            return regex.IsMatch(chunk.TrimStart());
        }

        public bool ParseObjectEnd(string chunk)
        {
            var regex = new Regex("(?<!\\}.*)\\}$");
            return regex.IsMatch(chunk.TrimEnd());
        }

        public bool ParseDelimiterStart(string chunk)
        {
            var regex = new Regex("^\\s*\\\"(?!.*\\\")");
            return regex.IsMatch(chunk);
        }

        public bool ParseDelimiterEnd(string chunk)
        {
            var regex = new Regex("(?<!\\\")[^\\\"]*\\\"\\s*[:|,]?\\s*$");
            return regex.IsMatch(chunk);
        }

        public bool ParseSeperator(string chunk)
        {
            var regex = new Regex("(?<!:.*)(\\\"\\s*)?:(\\s*\\\")?(?!.*:)");
            return regex.IsMatch(chunk);
        }

        public bool ParseEndOfLine(string chunk)
        {
            var regex = new Regex("(?<![^,]*,),(?![^,]*,)");
            return regex.IsMatch(chunk);
        }

        public bool ParseDelimiterBeforeSeperator(string chunk)
        {
            var regex = new Regex(".*\\\"\\s*:");
            return regex.IsMatch(chunk);
        }

        public bool ParseDelimiterAfterSeperator(string chunk)
        {
            var regex = new Regex("^\\s*:\\s*\\\"[^\\\"]*");
            return regex.IsMatch(chunk);
        }
    }
}
