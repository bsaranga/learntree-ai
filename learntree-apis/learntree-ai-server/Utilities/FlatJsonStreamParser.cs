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
                    Console.WriteLine("__________Object Beginning");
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
                        Console.WriteLine("__________Property Capture Started");
                        propertyCaptureStarted = true;
                        chunk = string.Empty;
                    }

                    if (chunk == "\":")
                    {
                        Console.WriteLine("__________Property Capture Ended");
                        propertyCaptureStarted = false;
                        valueCaptureStarted = true;
                        Keys.Add(cache);
                        chunk = string.Empty;
                        cache = string.Empty;
                    }

                    if (chunk == " \"" && !propertyCaptureStarted)
                    {
                        chunk = string.Empty;
                        Console.WriteLine("___VALUE CAPTURE START TOKEN");
                    }

                    if (chunk == "\",\n" || chunk == "\"\n")
                    {
                        Console.WriteLine("__________Value Capture Ended");
                        valueCaptureStarted = false;
                        Values.Add(cache);
                        await InvokeEventHandler();
                        Console.WriteLine("____ADDED TO VALUE LIST____");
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
            if (OnValueAdded != null)
                await OnValueAdded.Invoke(new string[] { Keys.Last(), Values.Last() });
        }
    }
}
