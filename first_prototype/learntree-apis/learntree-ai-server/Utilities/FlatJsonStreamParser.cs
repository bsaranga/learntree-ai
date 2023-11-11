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

        public async Task ParseChunk(string chunk)
        {
            if (chunk != null && OnValueAdded != null)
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

                    if (ValueCaptureEnd(chunk) || chunk == "\",\n" || chunk == "\"\n")
                    {
                        valueCaptureStarted = false;
                        var index = chunk.IndexOf('"');
                        cache += chunk.Substring(0, index);

                        Values.Add(cache);
                        await InvokeEventHandler();
                        
                        chunk = string.Empty;
                        cache = string.Empty;
                    } else
                    {
                        Console.WriteLine(chunk);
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

        private async Task InvokeEventHandler()
        {
            if (OnValueAdded != null && Keys.Any() && Values.Any())
                await OnValueAdded.Invoke(new string[] { Keys.Last(), Values.Last() });
        }

        private bool ValueCaptureEnd(string chunk)
        {
            var regex = new Regex("[^(\\\"|\\s)]*\\\",?[\\n]?$");
            return regex.IsMatch(chunk);
        }
    }
}
