using System.Text.RegularExpressions;

namespace learntree_ai_server.Utilities
{
    public delegate Task ValueAdded(string[] keyValuePair);
    public class FlatJsonStreamParser
    {
        public List<string> Keys { get; } = new List<string>();
        public List<string> Values { get; } = new List<string>();

        public event ValueAdded? OnValueAdded;

        private bool objectCaptureStarted = false;

        private bool propertyCaptureStarted = false;

        private bool valueCaptureStarted = false;

        private string cache = string.Empty;

        public void ParseChunk(string chunk)
        {
            if (chunk != null)
            {
                if (ParseObjectBeginning(chunk))
                {
                    if (objectCaptureStarted)
                        throw new Exception("Parser Error: Nested objects are not allowed.");
                    objectCaptureStarted = true;

                    var index = chunk.IndexOf('{');
                    chunk = chunk.Substring(index + 1).TrimStart();
                }

                if (ParseObjectEnd(chunk))
                    objectCaptureStarted = false;

                if (objectCaptureStarted && !string.IsNullOrWhiteSpace(chunk))
                {
                    // Parse
                    if (chunk == " \"" && !valueCaptureStarted)
                    {
                        propertyCaptureStarted = true;
                        chunk = string.Empty;
                    }

                    if (chunk == "\":")
                    {
                        propertyCaptureStarted = false;
                        valueCaptureStarted = true;
                        Keys.Add(cache);
                        chunk = string.Empty;
                        cache = string.Empty;
                    }

                    if (chunk == " \"" && !propertyCaptureStarted)
                    {
                        chunk = string.Empty;
                    }

                    if (chunk == "\",\n" || chunk == "\"\n")
                    {
                        valueCaptureStarted = false;
                        Values.Add(cache);
                        InvokeEventHandler();
                        chunk = string.Empty;
                        cache = string.Empty;
                    }

                    if (propertyCaptureStarted || valueCaptureStarted)
                    {
                        cache += chunk;
                    }
                }
            }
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

        private void InvokeEventHandler()
        {
            OnValueAdded?.Invoke(new string[] { Keys.Last(), Values.Last() }).Wait();
        }
    }
}
